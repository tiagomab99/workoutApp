import { TextField } from './TextField';

type NumberFieldProps = {
  label?: string;
  value: number | null;
  onChangeValue: (value: number | null) => void;
  placeholder?: string;
};

// Thin numeric wrapper around TextField: renders `null` as an empty input and
// parses back to `null` on invalid/empty text rather than coercing to 0 —
// callers (e.g. weight/reps/RIR fields) need to distinguish "unset" from zero.
export function NumberField({ label, value, onChangeValue, placeholder }: NumberFieldProps) {
  return (
    <TextField
      label={label}
      value={value === null ? '' : String(value)}
      onChangeText={(text) => {
        if (text === '') {
          onChangeValue(null);
          return;
        }
        const parsed = Number(text.replace(',', '.'));
        onChangeValue(Number.isNaN(parsed) ? null : parsed);
      }}
      placeholder={placeholder}
      keyboardType="decimal-pad"
      inputMode="decimal"
    />
  );
}
