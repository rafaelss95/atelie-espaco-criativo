import type { Metrics } from '#source/metrics';
import { copy } from '#source/copy';

export const PRIVACY_PATH = '/privacidade';

export function privacyTopics({ recorderKey, visitsToken }: Metrics): ReadonlyArray<PrivacyTopic> {
  const topics = [
    {
      isShown: visitsToken != null,
      text: copy.text.privacyVisitsText,
      title: copy.text.privacyVisitsTitle,
    },
    {
      isShown: recorderKey != null,
      text: copy.text.privacyRecorderText,
      title: copy.text.privacyRecorderTitle,
    },
    { isShown: true, text: copy.text.privacyOrderText, title: copy.text.privacyOrderTitle },
    { isShown: true, text: copy.text.privacyDeviceText, title: copy.text.privacyDeviceTitle },
  ];
  return topics.flatMap(({ isShown, text, title }) => (isShown ? [{ text, title }] : []));
}

type PrivacyTopic = { text: string; title: string };
