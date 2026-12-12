import {
  createContext,
  MutableRefObject,
  PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Chart, ChartSettings } from "@/domain/chart";
import { usePersistedState } from "@/hooks/use-persisted-state";

const LOCALSTORAGE_KEY = "chord_v1";

interface ChartContextType {
  chart: Chart;
  setChart: (chart: Chart) => void;
  resetSettings: () => void;
  size: { width: number; height: number };
  setSize(size: { width: number; height: number }): void;
  ref: MutableRefObject<HTMLDivElement | null>;
  /** False until the chart stored in local storage has been applied. */
  hydrated: boolean;
}

const defaultSVGuitarSettings: ChartSettings = {
  fretSize: 1.75,
  barreChordRadius: 0.5,
  frets: 4,
  strings: 6,
  showFretMarkers: false,
};

const isCount = (value: unknown, min: number) =>
  Number.isInteger(value) &&
  (value as number) >= min &&
  (value as number) <= 50;

/**
 * A fractional or negative fret/string count makes the editor throw. Such values
 * got persisted before the form rejected them, so repair them wherever they come from.
 */
export function withValidSize(chart: Chart): Chart {
  const { frets, strings } = chart.settings;
  if (isCount(frets, 1) && isCount(strings, 2)) {
    return chart;
  }

  return {
    ...chart,
    settings: {
      ...chart.settings,
      frets: isCount(frets, 1) ? frets : defaultSVGuitarSettings.frets,
      strings: isCount(strings, 2) ? strings : defaultSVGuitarSettings.strings,
    },
  };
}

const ChartContext = createContext<ChartContextType | undefined>(undefined);

export const ChartProvider: React.FunctionComponent<PropsWithChildren<{}>> = ({
  children,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);

  const [storedChart, setChart, hydrated] = usePersistedState<Chart>(
    LOCALSTORAGE_KEY,
    {
      chord: {
        fingers: [],
        barres: [],
      },
      settings: defaultSVGuitarSettings,
    },
  );

  const chart = useMemo(() => withValidSize(storedChart), [storedChart]);

  const [size, setSize] = useState({
    width: 0,
    height: 0,
  });

  const resetSettings = useCallback(() => {
    setChart({
      chord: chart.chord,
      settings: defaultSVGuitarSettings,
    });
  }, [setChart, chart.chord]);

  return (
    <ChartContext.Provider
      value={{ chart, setChart, size, setSize, ref, resetSettings, hydrated }}
    >
      {children}
    </ChartContext.Provider>
  );
};

export const useChart = () => {
  const context = useContext(ChartContext);
  if (context === undefined) {
    throw new Error(`useChart must be used within a ChartProvider.`);
  }
  return context;
};
