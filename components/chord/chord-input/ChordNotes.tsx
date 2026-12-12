import * as React from "react";
import { ClickCellContainer } from "./ClickCellContainer";
import { IChordInputSettings } from "../ChordEditor";
import { ShapeButton } from "./ShapeButton";
import { Shape } from "@svguitar/core";
import { ChordMatrix } from "../../../services/chord-matrix";
import { EditMode } from "../../../domain/edit-mode";

export interface IChordTextInputProps {
  settings: IChordInputSettings;
  matrix: ChordMatrix;
  editMode: EditMode;
  onMatrixChange: (matrix: ChordMatrix) => void;
  onEditModeChange: (editMode: EditMode) => void;
  circleSize: number;
}

export const ChordNotes = (props: IChordTextInputProps) => {
  const matrix = props.matrix;

  return (
    <ClickCellContainer
      {...props.settings}
      numFrets={matrix.numFrets}
      numStrings={matrix.numStrings}
      clickThrough={props.editMode !== EditMode.EDIT_SHAPE}
    >
      {matrix.rows.map((_, fretIndex) =>
        matrix
          .getSections(fretIndex)
          .map(({ length, empty, string: stringIndex }, sectionIndex) => (
            <div
              key={`${fretIndex}-${stringIndex}-${sectionIndex}`}
              className="relative flex flex-col items-center justify-center"
              style={{ gridColumn: `span ${length}` }}
              onClick={
                empty
                  ? () => props.onEditModeChange(EditMode.EDIT_NOTES)
                  : void 0
              }
            >
              {!empty && matrix.isBarre(fretIndex, stringIndex) && (
                <div
                  className="w-full"
                  style={{
                    height: props.circleSize,
                    borderRadius: props.circleSize / 2,
                    backgroundColor:
                      matrix.get(fretIndex, stringIndex).color ?? "var(--fg)",
                  }}
                />
              )}
              {!empty && !matrix.isBarre(fretIndex, stringIndex) && (
                <ShapeButton
                  shape={
                    props.matrix.get(fretIndex, stringIndex).shape ??
                    Shape.CIRCLE
                  }
                  onClick={() =>
                    props.onMatrixChange(
                      matrix.nextShape(stringIndex, fretIndex)
                    )
                  }
                  circleSize={props.circleSize}
                  length={length}
                  color={
                    matrix.get(fretIndex, stringIndex).color ?? "var(--fg)"
                  }
                />
              )}
            </div>
          ))
      )}
    </ClickCellContainer>
  );
};
