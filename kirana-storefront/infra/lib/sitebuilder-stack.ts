
import * as path from 'node:path';
import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigwv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as authorizers from 'aws-cdk-lib/aws-apigatewayv2-authorizers';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as cloudfrontOrigins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import * as budgets from 'aws-cdk-lib/aws-budgets';
import * as s3Deployment from 'aws-cdk-lib/aws-s3-deployment';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as lambdaNode from 'aws-cdk-lib/aws-lambda-nodejs';
import * as integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';


export class SiteBuilderStack extends cdk.Stack {
  public readonly table: dynamodb.Table;
  public readonly userPool: cognito.UserPool;
  public readonly userPoolClient: cognito.UserPoolClient;
  public readonly api: apigwv2.HttpApi;
  public readonly ownerAuthorizer: authorizers.HttpJwtAuthorizer;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    this.table = new dynamodb.Table(this, 'SiteBuilderTable', {
      tableName: 'SiteBuilder',
      partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'sk', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    this.userPool = new cognito.UserPool(this, 'OwnersUserPool', {
      userPoolName: 'sitebuilder-owners',
      selfSignUpEnabled: true,
      signInAliases: { email: true },
      autoVerify: { email: true },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      passwordPolicy: {
        minLength: 10,
        requireDigits: true,
        requireLowercase: true,
        requireUppercase: true,
        requireSymbols: false,
      },
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    this.userPoolClient = this.userPool.addClient('BuilderClient', {
      userPoolClientName: 'sitebuilder-builder',
      generateSecret: false,
      disableOAuth: true,
      authFlows: { userSrp: true, userPassword: true },
      preventUserExistenceErrors: true,
      enableTokenRevocation: true,
      accessTokenValidity: cdk.Duration.hours(1),
      idTokenValidity: cdk.Duration.hours(1),
      refreshTokenValidity: cdk.Duration.days(30),
    });

    this.api = new apigwv2.HttpApi(this, 'SiteBuilderHttpApi', {
      apiName: 'sitebuilder-api',
      description: 'Website builder owner and public-site API',
      createDefaultStage: true,
    });

    const assetsBucket = new s3.Bucket(this, 'SiteAssetsBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });
    const audioBucket = new s3.Bucket(this, 'VoiceAudioBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      lifecycleRules: [{ prefix: 'voice/', expiration: cdk.Duration.days(1) }],
    });
    const assetsDistribution = new cloudfront.Distribution(this, 'AssetsDistribution', {
      defaultBehavior: {
        origin: cloudfrontOrigins.S3BucketOrigin.withOriginAccessControl(assetsBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      enabled: true,
    });
    const builderBucket = new s3.Bucket(this, 'BuilderUiBucket', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });
    const builderDistribution = new cloudfront.Distribution(this, 'BuilderUiDistribution', {
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: cloudfrontOrigins.S3BucketOrigin.withOriginAccessControl(builderBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
      },
      errorResponses: [
        { httpStatus: 403, responseHttpStatus: 200, responsePagePath: '/index.html', ttl: cdk.Duration.minutes(1) },
        { httpStatus: 404, responseHttpStatus: 200, responsePagePath: '/index.html', ttl: cdk.Duration.minutes(1) },
      ],
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
      enabled: true,
    });
    const builderOrigin = `https://${builderDistribution.distributionDomainName}`;
    assetsBucket.addCorsRule({ allowedOrigins: [builderOrigin], allowedMethods: [s3.HttpMethods.POST], allowedHeaders: ['*'], maxAge: 300 });
    audioBucket.addCorsRule({ allowedOrigins: [builderOrigin], allowedMethods: [s3.HttpMethods.POST], allowedHeaders: ['*'], maxAge: 300 });
    new s3Deployment.BucketDeployment(this, 'DeployBuilderUi', {
      sources: [
        s3Deployment.Source.asset(path.join(__dirname, '../../frontend/dist')),
        s3Deployment.Source.jsonData('config.json', {
          apiUrl: this.api.apiEndpoint,
          userPoolId: this.userPool.userPoolId,
          clientId: this.userPoolClient.userPoolClientId,
          region: cdk.Stack.of(this).region,
        }),
      ],
      destinationBucket: builderBucket,
      distribution: builderDistribution,
      distributionPaths: ['/*'],
    });
    const transcribeInputRole = new iam.Role(this, 'TranscribeInputReadRole', {
      assumedBy: new iam.ServicePrincipal('transcribe.amazonaws.com'),
    });
    audioBucket.grantRead(transcribeInputRole, 'voice/*');

    const issuer = `https://cognito-idp.${cdk.Stack.of(this).region}.amazonaws.com/${this.userPool.userPoolId}`;
    this.ownerAuthorizer = new authorizers.HttpJwtAuthorizer('OwnerJwtAuthorizer', issuer, {
      jwtAudience: [this.userPoolClient.userPoolClientId],
      identitySource: ['$request.header.Authorization'],
    });

    const functionFor = (id: string, entry: string, timeoutSeconds = 15, functionName?: string) => new lambdaNode.NodejsFunction(this, id, {
      functionName,
      entry: path.join(__dirname, '../../lambdas', entry),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      memorySize: 256,
      timeout: cdk.Duration.seconds(timeoutSeconds),
      projectRoot: path.join(__dirname, '../..'),
      logGroup: new logs.LogGroup(this, `${id}Logs`, {
        retention: logs.RetentionDays.ONE_WEEK,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      }),
      bundling: {
        minify: true,
        sourceMap: false,
        sourcesContent: false,
      },
      environment: { TABLE_NAME: this.table.tableName },
    });

    const generateFn = functionFor('GenerateSiteFunction', 'generate/handler.ts', 30);
    generateFn.addEnvironment('GROQ_PARAMETER_NAME', '/sitebuilder/groq-api-key');
    generateFn.addEnvironment('GROQ_MODEL', 'openai/gpt-oss-120b');
    generateFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:TransactWriteItems', 'dynamodb:PutItem'], resources: [this.table.tableArn] }));
    generateFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['ssm:GetParameter'],
      resources: [`arn:${cdk.Stack.of(this).partition}:ssm:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:parameter/sitebuilder/groq-api-key`],
    }));
    const shopsFn = functionFor('OriginalAppShopsFunction', 'shops/handler.ts', 30);
    shopsFn.addEnvironment('GROQ_PARAMETER_NAME', '/sitebuilder/groq-api-key');
    shopsFn.addEnvironment('GROQ_MODEL', 'openai/gpt-oss-120b');
    shopsFn.addEnvironment('PEXELS_PARAMETER_NAME', '/sitebuilder/pexels-api-key');
    shopsFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:UpdateItem'], resources: [this.table.tableArn] }));
    shopsFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['ssm:GetParameter'],
      resources: [
        `arn:${cdk.Stack.of(this).partition}:ssm:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:parameter/sitebuilder/groq-api-key`,
        `arn:${cdk.Stack.of(this).partition}:ssm:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:parameter/sitebuilder/pexels-api-key`,
      ],
    }));
    const publicShopsFn = functionFor('PublicShopsFunction', 'shops/public-handler.ts');
    publicShopsFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:GetItem'], resources: [this.table.tableArn] }));
    const shopRecordsFn = functionFor('OriginalAppRecordsFunction', 'shops/records-handler.ts');
    shopRecordsFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem', 'dynamodb:UpdateItem', 'dynamodb:DeleteItem'], resources: [this.table.tableArn] }));
    const sitesFn = functionFor('SitesCrudFunction', 'sites/handler.ts');
    sitesFn.addEnvironment('ASSETS_BUCKET_NAME', assetsBucket.bucketName);
    sitesFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:UpdateItem'], resources: [this.table.tableArn] }));
    sitesFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:GetObject'], resources: [`${assetsBucket.bucketArn}/*`] }));
    const recordsFn = functionFor('RecordsCrudFunction', 'records/handler.ts');
    recordsFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem', 'dynamodb:Query', 'dynamodb:PutItem', 'dynamodb:UpdateItem', 'dynamodb:DeleteItem'],
      resources: [this.table.tableArn],
    }));
    const publishFn = functionFor('PublishSiteFunction', 'publish/handler.ts', 90, 'sitebuilder-publish');
    publishFn.addEnvironment('PUBLISH_FUNCTION_NAME', 'sitebuilder-publish');
    publishFn.addEnvironment('API_BASE_URL', this.api.apiEndpoint);
    publishFn.addEnvironment('BUILDER_BUCKET_NAME', builderBucket.bucketName);
    publishFn.addEnvironment('USER_POOL_ID', this.userPool.userPoolId);
    publishFn.addEnvironment('USER_POOL_CLIENT_ID', this.userPoolClient.userPoolClientId);

    builderBucket.grantRead(publishFn);
    publishFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:GetItem', 'dynamodb:UpdateItem'], resources: [this.table.tableArn] }));
    publishFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['lambda:InvokeFunction'],
      resources: [`arn:${cdk.Stack.of(this).partition}:lambda:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:function:sitebuilder-publish`],
    }));
    publishFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['amplify:CreateApp', 'amplify:CreateBranch', 'amplify:CreateDeployment', 'amplify:StartDeployment', 'amplify:GetJob', 'amplify:GetApp', 'amplify:TagResource', 'amplify:UpdateApp'],
      resources: ['*'],
    }));
    publishFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['sns:CreateTopic', 'sns:Subscribe', 'sns:TagResource'],
      resources: [`arn:${cdk.Stack.of(this).partition}:sns:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:site-*`],
    }));
    const publicRegisterFn = functionFor('PublicRegisterFunction', 'public-register/handler.ts');
    publicRegisterFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['dynamodb:GetItem', 'dynamodb:PutItem'], resources: [this.table.tableArn],
    }));
    publicRegisterFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['sns:Publish'],
      resources: [`arn:${cdk.Stack.of(this).partition}:sns:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:site-*`],
    }));
    const imagesFn = functionFor('ImageUploadUrlFunction', 'images/handler.ts');
    imagesFn.addEnvironment('ASSETS_BUCKET_NAME', assetsBucket.bucketName);
    imagesFn.addEnvironment('ASSETS_CDN_URL', `https://${assetsDistribution.distributionDomainName}`);
    imagesFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['dynamodb:GetItem', 'dynamodb:UpdateItem'], resources: [this.table.tableArn] }));
    imagesFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:ListBucket'], resources: [assetsBucket.bucketArn] }));
    imagesFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:PutObject'], resources: [`${assetsBucket.bucketArn}/*`] }));
    const voiceFn = functionFor('VoiceTranscriptionFunction', 'voice/handler.ts');
    voiceFn.addEnvironment('AUDIO_BUCKET_NAME', audioBucket.bucketName);
    voiceFn.addEnvironment('TRANSCRIBE_ROLE_ARN', transcribeInputRole.roleArn);
    voiceFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['s3:PutObject', 's3:GetObject'], resources: [`${audioBucket.bucketArn}/voice/*`] }));
    voiceFn.addToRolePolicy(new iam.PolicyStatement({
      actions: ['transcribe:StartTranscriptionJob', 'transcribe:GetTranscriptionJob'],
      resources: [`arn:${cdk.Stack.of(this).partition}:transcribe:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:transcription-job/sb-*`],
    }));
    voiceFn.addToRolePolicy(new iam.PolicyStatement({ actions: ['iam:PassRole'], resources: [transcribeInputRole.roleArn], conditions: { StringEquals: { 'iam:PassedToService': 'transcribe.amazonaws.com' } } }));

    const optionsFn = functionFor('OwnerCorsOptionsFunction', 'shared/options.ts');
    [generateFn, shopsFn, shopRecordsFn, sitesFn, recordsFn, publishFn, imagesFn, voiceFn, optionsFn].forEach((fn) => fn.addEnvironment('BUILDER_ORIGIN', builderOrigin));

    const shopsIntegration = new integrations.HttpLambdaIntegration('OriginalAppShopsIntegration', shopsFn);
    const publicShopsIntegration = new integrations.HttpLambdaIntegration('PublicShopsIntegration', publicShopsFn);
    const shopRecordsIntegration = new integrations.HttpLambdaIntegration('OriginalAppRecordsIntegration', shopRecordsFn);


    const publishIntegration = new integrations.HttpLambdaIntegration('PublishIntegration', publishFn);
    const imagesIntegration = new integrations.HttpLambdaIntegration('OriginalAppImagesIntegration', imagesFn);
    const voiceIntegration = new integrations.HttpLambdaIntegration('OriginalAppVoiceIntegration', voiceFn);
    const publicRegisterIntegration = new integrations.HttpLambdaIntegration('PublicRegisterIntegration', publicRegisterFn);


    const optionsIntegration = new integrations.HttpLambdaIntegration('OwnerOptionsIntegration', optionsFn);
    const ownerRoute = (pathPattern: string, method: apigwv2.HttpMethod, integration: integrations.HttpLambdaIntegration) => {
      this.api.addRoutes({ path: pathPattern, methods: [method], integration, authorizer: this.ownerAuthorizer });
    };
    this.api.addRoutes({ path: '/{proxy+}', methods: [apigwv2.HttpMethod.OPTIONS], integration: optionsIntegration });
    ownerRoute('/api/shops', apigwv2.HttpMethod.POST, shopsIntegration);
    ownerRoute('/api/shops', apigwv2.HttpMethod.GET, shopsIntegration);
    ownerRoute('/api/shops/{slug}', apigwv2.HttpMethod.GET, shopsIntegration);
    ownerRoute('/api/shops/{slug}', apigwv2.HttpMethod.PUT, shopsIntegration);
    ownerRoute('/api/shops/{slug}/publish', apigwv2.HttpMethod.POST, publishIntegration);
    ownerRoute('/api/shops/{slug}/publish', apigwv2.HttpMethod.GET, publishIntegration);
    ownerRoute('/api/shops/{slug}/images/upload-url', apigwv2.HttpMethod.POST, imagesIntegration);
    ownerRoute('/api/voice/upload-url', apigwv2.HttpMethod.POST, voiceIntegration);
    ownerRoute('/api/voice/start', apigwv2.HttpMethod.POST, voiceIntegration);
    ownerRoute('/api/voice/{jobName}', apigwv2.HttpMethod.GET, voiceIntegration);
    ownerRoute('/api/shops/{slug}/records', apigwv2.HttpMethod.GET, shopRecordsIntegration);
    ownerRoute('/api/shops/{slug}/records', apigwv2.HttpMethod.POST, shopRecordsIntegration);
    ownerRoute('/api/shops/{slug}/records/{recordId}', apigwv2.HttpMethod.PUT, shopRecordsIntegration);
    ownerRoute('/api/shops/{slug}/records/{recordId}', apigwv2.HttpMethod.DELETE, shopRecordsIntegration);
    this.api.addRoutes({ path: '/api/public/shops/{slug}', methods: [apigwv2.HttpMethod.GET, apigwv2.HttpMethod.OPTIONS], integration: publicShopsIntegration });
    this.api.addRoutes({ path: '/api/public/shops/{slug}/register', methods: [apigwv2.HttpMethod.POST, apigwv2.HttpMethod.OPTIONS], integration: publicRegisterIntegration });
    const defaultStage = this.api.defaultStage?.node.defaultChild as apigwv2.CfnStage | undefined;
    if (defaultStage) {
      defaultStage.routeSettings = {
        'POST /api/public/shops/{slug}/register': { ThrottlingBurstLimit: 20, ThrottlingRateLimit: 10 },
                'POST /api/voice/upload-url': { ThrottlingBurstLimit: 5, ThrottlingRateLimit: 1 },
                'POST /api/voice/start': { ThrottlingBurstLimit: 5, ThrottlingRateLimit: 1 },
      };
      for (const resource of this.api.node.findAll()) {
        if (resource instanceof apigwv2.CfnRoute) {
          defaultStage.addDependency(resource);
        }
      }
    }

    const opsTopic = new sns.Topic(this, 'OpsAlertsTopic', { topicName: 'ops-alerts' });
    const alertEmail = this.node.tryGetContext('alertEmail') as string | undefined;
    if (alertEmail) {
      opsTopic.addSubscription(new subscriptions.EmailSubscription(alertEmail));
    }
    const alarm = (id: string, metric: cloudwatch.Metric, threshold: number) => {
      const result = new cloudwatch.Alarm(this, id, {
        metric,
        threshold,
        evaluationPeriods: 1,
        datapointsToAlarm: 1,
        comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
      });
      result.addAlarmAction(new cloudwatchActions.SnsAction(opsTopic));
      return result;
    };
    alarm('GenerateErrorsAlarm', shopsFn.metricErrors({ period: cdk.Duration.minutes(5), statistic: 'Sum' }), 1);
    alarm('PublishErrorsAlarm', publishFn.metricErrors({ period: cdk.Duration.minutes(5), statistic: 'Sum' }), 1);
    alarm('ApiFiveXxAlarm', this.api.metricServerError({ period: cdk.Duration.minutes(5), statistic: 'Sum' }), 5);
    new cloudwatch.Dashboard(this, 'SiteBuilderDashboard', {
      dashboardName: 'sitebuilder',
      widgets: [
        [new cloudwatch.GraphWidget({ title: 'Lambda invocations', left: [shopsFn.metricInvocations(), publishFn.metricInvocations()] })],
        [new cloudwatch.GraphWidget({ title: 'Lambda errors', left: [shopsFn.metricErrors(), publishFn.metricErrors()] })],
        [new cloudwatch.GraphWidget({ title: 'p95 duration (ms)', left: [shopsFn.metricDuration({ statistic: 'p95' }), publishFn.metricDuration({ statistic: 'p95' })] })],
      ],
    });
    const notifications = alertEmail ? [50, 80].map((threshold) => ({
      notification: {
        notificationType: 'ACTUAL', comparisonOperator: 'GREATER_THAN', threshold,
        thresholdType: 'PERCENTAGE', timeUnit: 'MONTHLY',
      },
      subscribers: [{ subscriptionType: 'EMAIL', address: alertEmail }],
    })) : undefined;
    new budgets.CfnBudget(this, 'MonthlyBudget', {
      budget: {
        budgetName: 'sitebuilder-monthly-10-usd', budgetType: 'COST', timeUnit: 'MONTHLY',
        budgetLimit: { amount: 10, unit: 'USD' },
      },
      notificationsWithSubscribers: notifications,
    });

    new cdk.CfnOutput(this, 'ApiUrl', { value: this.api.apiEndpoint });
    new cdk.CfnOutput(this, 'UserPoolId', { value: this.userPool.userPoolId });
    new cdk.CfnOutput(this, 'ClientId', { value: this.userPoolClient.userPoolClientId });
    new cdk.CfnOutput(this, 'Region', { value: cdk.Stack.of(this).region });
    new cdk.CfnOutput(this, 'AssetsUrl', { value: `https://${assetsDistribution.distributionDomainName}` });
    new cdk.CfnOutput(this, 'BuilderUrl', { value: builderOrigin });
  }
}
