#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { SiteBuilderStack } from '../lib/sitebuilder-stack';

const app = new cdk.App();
new SiteBuilderStack(app, 'SiteBuilderStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: 'ap-south-1',
  },
});
