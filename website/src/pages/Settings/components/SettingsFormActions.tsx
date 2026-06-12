import { Button } from '@heroui/react';

interface SettingsFormActionsProps {
  onSave: () => void;
  onReset: () => void;
  savedAt?: string | null;
}

export default function SettingsFormActions({
  onSave,
  onReset,
  savedAt,
}: SettingsFormActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onPress={onSave} className="font-semibold">
        Save changes
      </Button>
      <Button variant="outline" onPress={onReset}>
        Reset to defaults
      </Button>
      {savedAt && (
        <span className="text-xs text-success">
          Saved at{' '}
          {new Date(savedAt).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      )}
    </div>
  );
}
