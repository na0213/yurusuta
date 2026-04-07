import { createContext, useContext, useState, useCallback } from 'react';
import { AchievementModal, AchievementEvent } from '@/components/garden/AchievementModal';
import type { Badge, AddPointsResult } from '@/types';

// ── Context ──────────────────────────────────────────────────────────────

interface AchievementContextValue {
  enqueue: (event: AchievementEvent) => void;
  enqueueFromResult: (
    result: AddPointsResult,
    opts?: {
      actionText?: string;
      itemName?: string;
      prevStage?: number;
      theme?: 'plant' | 'pet' | 'japan_trip';
      stageName?: string;
      pointsToNext?: number;
      nextStageName?: string;
      prevItemName?: string;
    }
  ) => void;
}

const AchievementContext = createContext<AchievementContextValue>({
  enqueue: () => {},
  enqueueFromResult: () => {},
});

export function useAchievementQueue(): AchievementContextValue {
  return useContext(AchievementContext);
}

// ── Priority sorting ─────────────────────────────────────────────────────

const PRIORITY: Record<AchievementEvent['type'], number> = {
  badge: 0,      // highest (rarest)
  stage_up: 1,   // second
  challenge_complete: 2, // last
};

function sortByPriority(events: AchievementEvent[]): AchievementEvent[] {
  return [...events].sort(
    (a, b) => PRIORITY[a.type] - PRIORITY[b.type]
  );
}

// ── Provider ─────────────────────────────────────────────────────────────

interface AchievementProviderProps {
  children: React.ReactNode;
}

export function AchievementProvider({ children }: AchievementProviderProps) {
  const [queue, setQueue] = useState<AchievementEvent[]>([]);

  const enqueue = useCallback((event: AchievementEvent) => {
    setQueue((prev) => sortByPriority([...prev, event]));
  }, []);

  const enqueueFromResult = useCallback(
    (
      result: AddPointsResult,
      opts?: {
        actionText?: string;
        itemName?: string;
        prevStage?: number;
        theme?: 'plant' | 'pet' | 'japan_trip';
        stageName?: string;
        pointsToNext?: number;
        nextStageName?: string;
        prevItemName?: string;
      }
    ) => {
      const events: AchievementEvent[] = [];

      // Badge achievements (highest priority)
      if (result.newBadges.length > 0) {
        result.newBadges.forEach((badge) => {
          events.push({
            type: 'badge',
            data: { badge },
          });
        });
      }

      // Stage up
      if (result.stageUp && opts) {
        events.push({
          type: 'stage_up',
          data: {
            theme: opts.theme ?? 'plant',
            itemName: opts.itemName ?? '',
            prevStage: opts.prevStage ?? 0,
            newStage: result.newStage ?? 0,
            newStageName: opts.stageName ?? '',
            pointsToNext: opts.pointsToNext ?? 0,
            nextStageName: opts.nextStageName ?? '',
            prevItemName: opts.prevItemName,
          },
        });
      }

      // Challenge complete (only if explicitly requested)
      if (opts?.actionText) {
        events.push({
          type: 'challenge_complete',
          data: { actionText: opts.actionText },
        });
      }

      if (events.length > 0) {
        setQueue((prev) => sortByPriority([...prev, ...events]));
      }
    },
    []
  );

  const handleClose = useCallback(() => {
    setQueue((prev) => prev.slice(1));
  }, []);

  const currentEvent = queue.length > 0 ? queue[0] : null;

  return (
    <AchievementContext.Provider value={{ enqueue, enqueueFromResult }}>
      {children}
      {currentEvent && (
        <AchievementModal event={currentEvent} onClose={handleClose} />
      )}
    </AchievementContext.Provider>
  );
}
