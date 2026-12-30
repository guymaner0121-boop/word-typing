import type { RegionInfo, SubwayLine } from '../types/metro';
import { SEOUL_LINES } from './seoulLines';

/**
 * Extensible region registry.
 * Currently Seoul (Lines 1-9) is enabled; Busan, Daegu, Gwangju, and Daejeon
 * can be activated by adding their line data modules and toggling `enabled: true`.
 */
export const REGIONS: RegionInfo[] = [
  { id: 'seoul', name: '서울/수도권', shortName: '서울/수도권', enabled: true },
  { id: 'busan', name: '부산', shortName: '부산', enabled: false, comingSoonLabel: '추후 추가 예정' },
  { id: 'daegu', name: '대구', shortName: '대구', enabled: false, comingSoonLabel: '추후 추가 예정' },
  { id: 'gwangju', name: '광주', shortName: '광주', enabled: false, comingSoonLabel: '추후 추가 예정' },
  { id: 'daejeon', name: '대전', shortName: '대전', enabled: false, comingSoonLabel: '추후 추가 예정' },
];

export const LINES_BY_REGION: Record<string, SubwayLine[]> = {
  seoul: SEOUL_LINES,
  busan: [],
  daegu: [],
  gwangju: [],
  daejeon: [],
};

export const ALL_ACTIVE_LINES: SubwayLine[] = Object.values(LINES_BY_REGION).flat();

export function getLineById(lineId: string): SubwayLine | undefined {
  return ALL_ACTIVE_LINES.find((line) => line.id === lineId);
}
