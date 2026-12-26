import React from "react";
import { fireEvent, render } from "@testing-library/react";
import { ChordInput } from "./ChordInput";
import { EditMode } from "../../../domain/edit-mode";
import { ChordMatrix } from "../../../services/chord-matrix";

const settings = { width: 300, height: 400, lineWidth: 2, circleSize: 20 };

function renderInput(matrix: ChordMatrix, onMatrixChange = jest.fn()) {
  const props = {
    settings,
    editMode: EditMode.EDIT_NOTES,
    onMatrixChange,
    onEditModeChange: jest.fn(),
  };
  const view = render(<ChordInput {...props} matrix={matrix} />);
  const cell = (fret: number, string: number) =>
    view.container.querySelector(
      `[data-row-index="${fret}"][data-string-index="${string}"]`,
    )!;
  const rerender = (m: ChordMatrix) =>
    view.rerender(<ChordInput {...props} matrix={m} />);
  return { cell, rerender, onMatrixChange };
}

it("forgets a drag that was released outside the grid", () => {
  const { cell, onMatrixChange } = renderInput(new ChordMatrix(5, 6));

  fireEvent.mouseDown(cell(4, 0));
  fireEvent.mouseUp(document.body);
  fireEvent.mouseEnter(cell(2, 3));

  expect(onMatrixChange).not.toHaveBeenCalled();
});

it("ignores a drag that started on a fret that was removed", () => {
  const { cell, rerender, onMatrixChange } = renderInput(new ChordMatrix(5, 6));

  fireEvent.mouseDown(cell(4, 0));
  rerender(new ChordMatrix(4, 6));

  expect(() => fireEvent.mouseEnter(cell(2, 3))).not.toThrow();
  expect(onMatrixChange).not.toHaveBeenCalled();
});
