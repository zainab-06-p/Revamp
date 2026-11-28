import { useEffect, useState } from 'react';

export default function EditableField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  className = ''
}) {
  const isArray = Array.isArray(value);
  const displayValue = isArray ? value.join(', ') : value || '';

  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState(displayValue);

  useEffect(() => {
    setLocalValue(displayValue);
  }, [displayValue]);

  function commit(nextValue) {
    if (isArray) {
      const normalized = String(nextValue)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      onChange(normalized);
      return;
    }

    onChange(String(nextValue).trim());
  }

  function handleBlur() {
    setIsEditing(false);
    commit(localValue);
  }

  if (isEditing) {
    return (
      <input
        autoFocus
        type={type}
        value={localValue}
        onChange={(event) => setLocalValue(event.target.value)}
        onBlur={handleBlur}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur();
          }
        }}
        className={`w-full rounded-xl border border-[#b8860b] bg-[#e5e4e2]/80 px-3 py-2 text-sm text-[#333333] outline-none ring-4 ring-[#b8860b1f] ${className}`}
        placeholder={placeholder}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsEditing(true)}
      className={`group w-full rounded-xl border border-transparent px-3 py-2 text-left transition-all hover:border-[#d4af37] hover:bg-[#e5e4e2]/80 ${className}`}
    >
      <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-[#333333]">{label}</p>
      <div className="flex items-center justify-between gap-3">
        <p className={`text-sm ${displayValue ? 'text-[#333333]' : 'italic text-[#9ba7a0]'}`}>
          {displayValue || placeholder || `Add ${label.toLowerCase()}...`}
        </p>
        <span className="text-xs font-bold text-[#333333] opacity-0 transition-opacity group-hover:opacity-100">
          Edit
        </span>
      </div>
    </button>
  );
}
