"use client";

import { T, useT } from "@magic-translate/react";
import React, { useCallback, useState } from "react";
import { Hand, RotateCw } from "lucide-react";
import { Orientation } from "@svguitar/core";
import { ChordEditor } from "@/components/chord/ChordEditor";
import { ChordSearch } from "@/components/chord/ChordSearch";
import { ChordResult } from "@/components/chord/ChordResult";
import { PlayButton } from "@/components/chord/PlayButton";
import { useChart } from "@/components/chord/useChart";
import { AdjustableChordSettings, ChordForm } from "@/components/ChordForm";
import { DownloadButtons } from "@/components/DownloadButtons";
import { SaveChord } from "@/components/saved-chords/SaveChord";
import { ShareButtons } from "@/components/ShareButtons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Chart } from "@/domain/chart";
import { useResizeHandler } from "@/hooks/use-resize-handler";
import { GA } from "@/services/google-analytics";

const panelHeading =
  "inline-block font-heading text-lg font-semibold tracking-tight";

const Home = () => {
  const t = useT();
  const { width, height } = useResizeHandler();
  const { setChart, chart, hydrated } = useChart();
  const [searchedChords, setSearchedChords] = useState(0);

  const onSettings = useCallback(
    (newSettings: AdjustableChordSettings) =>
      setChart({
        chord: chart.chord,
        settings: {
          ...chart.settings,
          ...newSettings,
        },
      }),
    [chart.chord, chart.settings, setChart],
  );

  const onSearchedChart = useCallback(
    (newChart: Chart, name: string) => {
      GA()?.("event", "select_searched_chord", { chord: name });
      setChart(newChart);
      setSearchedChords((count) => count + 1);
    },
    [setChart],
  );

  return (
    <>
      <ChordSearch settings={chart.settings} onChart={onSearchedChart} />
      {/*
        Keyed so the editor is rebuilt once the stored chart arrives or a chord
        is picked in the search: ChordForm and ChordEditor both copy the chart
        into their own state on mount.
      */}
      <React.Fragment
        key={`${hydrated ? "stored" : "default"}-${searchedChords}`}
      >
        <ChordForm settings={chart.settings} onSettings={onSettings} />
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="p-4">
            <div id="editor" className="relative">
              <h2 className={panelHeading}>
                <T>Editor</T>
              </h2>
              <div className="flex justify-center">
                <ChordEditor
                  numFrets={chart.settings.frets ?? 5}
                  numStrings={chart.settings.strings ?? 6}
                  chord={chart.chord}
                  settings={chart.settings}
                  onChart={setChart}
                  width={width * 0.9}
                  height={height * 0.6}
                />
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div id="result" className="relative h-full">
              <h2 className={panelHeading}>
                <T>Result</T>
              </h2>
              <div className="absolute right-0 top-0 z-10 flex gap-2">
                <PlayButton chart={chart} />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={
                        chart.settings.leftHanded ? "default" : "outline"
                      }
                      size="icon"
                      aria-label={t("Left-handed")}
                      aria-pressed={!!chart.settings.leftHanded}
                      onClick={() => {
                        GA()?.("event", "toggle_left_handed");
                        setChart({
                          ...chart,
                          settings: {
                            ...chart.settings,
                            leftHanded: !chart.settings.leftHanded,
                          },
                        });
                      }}
                    >
                      <Hand />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-64">
                    {t("Left-handed: mirror the chord diagram")}
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={t("Rotate chord diagram")}
                      onClick={() => {
                        GA()?.("event", "rotate_chord_diagram");
                        setChart({
                          ...chart,
                          settings: {
                            ...chart.settings,
                            orientation:
                              chart.settings.orientation ===
                              Orientation.horizontal
                                ? Orientation.vertical
                                : Orientation.horizontal,
                          },
                        });
                      }}
                    >
                      <RotateCw />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t("Rotate chord diagram")}</TooltipContent>
                </Tooltip>
              </div>
              <ChordResult />
            </div>
          </Card>
        </div>
      </React.Fragment>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <DownloadButtons title={chart.settings.title} />
        <div>
          <SaveChord chart={chart} replaceable />
          <ShareButtons chart={chart} />
        </div>
      </div>
    </>
  );
};

export default Home;
