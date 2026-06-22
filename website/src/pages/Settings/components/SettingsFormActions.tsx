import { Button } from '@heroui/react';
import { useTranslation } from 'react-i18next';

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
  const { t, i18n } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onPress={onSave} className="font-semibold">
        {t('settings.actions.save')}
      </Button>
      <Button variant="outline" onPress={onReset}>
        {t('settings.actions.reset')}
      </Button>
      {savedAt && (
        <span className="text-xs text-success">
          {t('settings.actions.savedAt', {
            time: new Date(savedAt).toLocaleTimeString(i18n.language, {
              hour: '2-digit',
              minute: '2-digit',
            }),
          })}
        </span>
      )}
    </div>
  );
}
