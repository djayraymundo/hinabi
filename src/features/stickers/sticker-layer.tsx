import { Pressable, StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useRotationGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import type { Sticker } from '@/domain/day';
import { t } from '@/i18n';
import { colors, spacing, TAP } from '@/theme';

import { StickerArt, stickerArt } from './art';
import { isOnSticker, moveBy, resizeBy, rotateBy, type Placement } from './placement';

/** Page height divided by page width. Sticker positions are ratios of this fixed page. */
export const PAGE_ASPECT = 5;

const GRAB_SLOP = 12;

type Handlers = {
  onSelect: (id: string | null) => void;
  /** Called when a gesture ends, never during it. */
  onPlace: (id: string, placement: Placement) => void;
  onRemove: (sticker: Sticker) => void;
};

type LayerProps = Handlers & { stickers: Sticker[]; selectedId: string | null; pageWidth: number };

/** Only the stickers themselves take touches, until one is selected. Then the whole page belongs to it. */
export function StickerLayer({ stickers, selectedId, pageWidth, ...handlers }: LayerProps) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]}>
      {stickers
        .filter((s) => stickerArt[s.art])
        .sort((a, b) => a.zIndex - b.zIndex)
        .map((s) => (
          <StickerItem key={s.id} sticker={s} selected={s.id === selectedId} pageWidth={pageWidth} {...handlers} />
        ))}
    </View>
  );
}

type ItemProps = Handlers & { sticker: Sticker; selected: boolean; pageWidth: number };

// The same moves without touch gestures, for screen readers.
const steps: Record<keyof typeof t.stickerActions, (p: Placement) => Placement> = {
  up: (p) => moveBy(p, 0, -0.02),
  down: (p) => moveBy(p, 0, 0.02),
  left: (p) => moveBy(p, -0.1, 0),
  right: (p) => moveBy(p, 0.1, 0),
  bigger: (p) => resizeBy(p, 1.2),
  smaller: (p) => resizeBy(p, 1 / 1.2),
  turnRight: (p) => rotateBy(p, 15),
  turnLeft: (p) => rotateBy(p, -15),
};

function StickerItem({ sticker, selected, pageWidth, onSelect, onPlace, onRemove }: ItemProps) {
  const { id, art, xRatio, yRatio, scale, rotation } = sticker;
  const { name, width, box } = stickerArt[art];
  const height = (width * box[3]) / box[2];
  const pageHeight = pageWidth * PAGE_ASPECT;

  // Owns the live position while mounted. The saved sticker only follows it.
  const placement = useSharedValue<Placement>({ xRatio, yRatio, scale, rotation });
  const stickerStyle = useAnimatedStyle(() => {
    const p = placement.get();
    return {
      transform: [
        { translateX: p.xRatio * pageWidth - width / 2 },
        { translateY: p.yRatio * pageHeight - height / 2 },
        { rotate: `${p.rotation}deg` },
        { scale: p.scale },
      ],
    };
  });

  const onAction = (action: string) => {
    if (action === 'activate') onSelect(selected ? null : id);
    if (action === 'remove') onRemove(sticker);
    if (action in steps) {
      const next = steps[action as keyof typeof steps](placement.get());
      placement.set(next);
      onPlace(id, next);
    }
  };

  return (
    <>
      {selected && (
        <EditSurface
          placement={placement}
          width={width}
          height={height}
          pageWidth={pageWidth}
          onDone={() => onSelect(null)}
          onPlace={(next) => onPlace(id, next)}
        />
      )}
      <Animated.View style={[styles.sticker, selected && styles.untouchable, stickerStyle]}>
        <Pressable
          accessibilityRole="imagebutton"
          accessibilityLabel={t.stickerOnPage(name)}
          accessibilityState={{ selected }}
          accessibilityActions={[
            { name: 'activate' },
            { name: 'remove', label: t.removeSticker(name) },
            ...Object.entries(t.stickerActions).map(([action, label]) => ({ name: action, label })),
          ]}
          onAccessibilityAction={(e) => onAction(e.nativeEvent.actionName)}
          // Keeps a shrunken sticker at least one full tap target wide.
          hitSlop={Math.max(0, (TAP / scale - Math.min(width, height)) / 2)}
          onPress={() => onSelect(id)}
        >
          <StickerArt id={art} />
          {selected && <View style={styles.outline} />}
        </Pressable>
      </Animated.View>
      {selected && (
        <RemoveButton placement={placement} name={name} width={width} height={height} pageWidth={pageWidth} onPress={() => onRemove(sticker)} />
      )}
    </>
  );
}

type SurfaceProps = {
  placement: SharedValue<Placement>;
  width: number;
  height: number;
  pageWidth: number;
  onDone: () => void;
  onPlace: (placement: Placement) => void;
};

/** Covers the page under the selected sticker, so two fingers fit even around a small one. */
function EditSurface({ placement, width, height, pageWidth, onDone, onPlace }: SurfaceProps) {
  const pageHeight = pageWidth * PAGE_ASPECT;
  const grabbed = useSharedValue(false);

  const isOn = (x: number, y: number) => {
    'worklet';
    const p = placement.get();
    return isOnSticker(x - p.xRatio * pageWidth, y - p.yRatio * pageHeight, p, width, height, GRAB_SLOP);
  };
  const save = () => {
    'worklet';
    scheduleOnRN(onPlace, placement.get());
  };

  const pan = usePanGesture({
    averageTouches: true,
    // Nothing else competes for this drag, so the sticker stays right under the finger.
    minDistance: 2,
    onBegin: (e) => {
      grabbed.set(isOn(e.x, e.y));
    },
    onUpdate: (e) => {
      // One finger has to start on the sticker. Two fingers carry it from anywhere.
      if (grabbed.get() || e.numberOfPointers > 1) placement.set(moveBy(placement.get(), e.changeX / pageWidth, e.changeY / pageHeight));
    },
    onDeactivate: () => {
      save();
    },
  });
  const pinch = usePinchGesture({
    onUpdate: (e) => {
      placement.set(resizeBy(placement.get(), e.scaleChange));
    },
    onDeactivate: () => {
      save();
    },
  });
  const twist = useRotationGesture({
    onUpdate: (e) => {
      placement.set(rotateBy(placement.get(), (e.rotationChange * 180) / Math.PI));
    },
    onDeactivate: () => {
      save();
    },
  });
  const tap = useTapGesture({
    maxDistance: 10,
    onDeactivate: (e) => {
      if (!e.canceled && !isOn(e.x, e.y)) scheduleOnRN(onDone);
    },
  });

  return (
    <GestureDetector gesture={useSimultaneousGestures(pan, pinch, twist, tap)}>
      <View style={StyleSheet.absoluteFill} collapsable={false} />
    </GestureDetector>
  );
}

type RemoveProps = { placement: SharedValue<Placement>; name: string; width: number; height: number; pageWidth: number; onPress: () => void };

/** Rides on the sticker's top right corner without growing or tilting with it. */
function RemoveButton({ placement, name, width, height, pageWidth, onPress }: RemoveProps) {
  const style = useAnimatedStyle(() => {
    const p = placement.get();
    const angle = (p.rotation * Math.PI) / 180;
    const cornerX = (width * p.scale) / 2 + spacing.ms;
    const cornerY = (-height * p.scale) / 2 - spacing.ms;
    const x = p.xRatio * pageWidth + cornerX * Math.cos(angle) - cornerY * Math.sin(angle);
    const y = p.yRatio * pageWidth * PAGE_ASPECT + cornerX * Math.sin(angle) + cornerY * Math.cos(angle);
    // Stays on the page even when the corner does not.
    const inside = (n: number, size: number) => Math.min(size - TAP, Math.max(0, n - TAP / 2));
    return { transform: [{ translateX: inside(x, pageWidth) }, { translateY: inside(y, pageWidth * PAGE_ASPECT) }] };
  });
  return (
    <Animated.View style={[styles.sticker, style]}>
      <Pressable accessibilityRole="button" accessibilityLabel={t.removeSticker(name)} onPress={onPress} style={({ pressed }) => [styles.remove, pressed && styles.pressed]}>
        <View style={styles.removeDot}>
          <Icon name="trash" size={17} color={colors.onDye} strokeWidth={2} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { pointerEvents: 'box-none', overflow: 'hidden' },
  sticker: { position: 'absolute', left: 0, top: 0 },
  // Touches fall through to the edit surface below.
  untouchable: { pointerEvents: 'none' },
  outline: { ...StyleSheet.absoluteFill, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.talong },
  remove: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  removeDot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.magenta, borderWidth: 1.5, borderColor: colors.onDye },
  pressed: { opacity: 0.7 },
});
