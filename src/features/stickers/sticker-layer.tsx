import { StyleSheet, View } from 'react-native';

import type { Sticker } from '@/domain/day';
import { t } from '@/i18n';

import { StickerArt, stickerArt } from './art';

/** Page height divided by page width. Sticker positions are ratios of this fixed page. */
export const PAGE_ASPECT = 5;

/** Stickers never take touches yet, so they cannot block a control under them. */
export function StickerLayer({ stickers, pageWidth }: { stickers: Sticker[]; pageWidth: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]}>
      {stickers.map((s) => {
        const sticker = stickerArt[s.art];
        if (!sticker) return null;
        const height = (sticker.width * sticker.box[3]) / sticker.box[2];
        return (
          <View
            key={s.id}
            accessible
            accessibilityRole="image"
            accessibilityLabel={t.stickerOnPage(sticker.name)}
            style={{
              position: 'absolute',
              left: s.xRatio * pageWidth - sticker.width / 2,
              top: s.yRatio * pageWidth * PAGE_ASPECT - height / 2,
              zIndex: s.zIndex,
              transform: [{ rotate: `${s.rotation}deg` }, { scale: s.scale }],
            }}
          >
            <StickerArt id={s.art} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({ layer: { pointerEvents: 'none', overflow: 'hidden' } });
