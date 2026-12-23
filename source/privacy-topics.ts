import type { Metrics } from '#source/metrics.ts';
import { copy } from '#source/copy.ts';

export const PRIVACY_PATH = '/privacidade';

export function privacyTopics({
  adPixelIdentifier,
  recorderKey,
  visitsToken,
}: Metrics): ReadonlyArray<PrivacyTopic> {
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
    {
      isShown: adPixelIdentifier != null,
      text: copy.text.privacyAdsText,
      title: copy.text.privacyAdsTitle,
    },
    { isShown: true, text: copy.text.privacyOrderText, title: copy.text.privacyOrderTitle },
    { isShown: true, text: copy.text.privacyDeviceText, title: copy.text.privacyDeviceTitle },
  ];
  return topics.flatMap(({ isShown, text, title }) => (isShown ? [{ text, title }] : []));
}

type PrivacyTopic = { text: string; title: string };
