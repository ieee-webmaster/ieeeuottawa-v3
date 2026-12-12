// Mounted in the preview document only while the editor is active.
export const canvasStyles = `
[data-section-id] {
  cursor: pointer;
  scroll-margin: 110px;
}
[data-section-id]:hover {
  outline: 1px dashed #38a3ff;
  outline-offset: -2px;
}
[data-section-id]:empty {
  display: grid;
  place-items: center;
  min-height: 88px;
  border: 1px dashed #719ac4;
}
[data-section-id]:empty::after {
  content: attr(data-section-type) ' · Open fields to complete this section';
  font: 14px system-ui;
}
[data-section-id] a.absolute.inset-0 {
  pointer-events: none;
}
[data-builder-target]:focus-visible {
  outline: 3px solid #38a3ff;
  outline-offset: 3px;
  scroll-margin-block: 8rem;
}
[data-edit-field]:hover,
[data-edit-run]:hover {
  outline: 1px dashed #38a3ff;
  outline-offset: 3px;
  cursor: text;
}
[data-section-id] [contenteditable] {
  outline: 2px solid #38a3ff;
  outline-offset: 3px;
  cursor: text;
  white-space: pre-wrap;
  min-width: 1ch;
}
[data-builder-toolbar] {
  position: fixed;
  bottom: calc(16px + var(--builder-inset, 0px));
  left: 50%;
  transform: translateX(-50%);
  z-index: 2147483646;
  width: max-content;
  max-width: calc(100vw - 16px);
  background: #101c32;
  color: white;
  font:
    500 13px/1.35 system-ui,
    sans-serif;
  border: 1px solid #ffffff30;
  border-radius: 12px;
  box-shadow: 0 8px 32px #0004;
  padding: 6px;
  color-scheme: dark;
}
[data-builder-toolbar] .builder-marks {
  display: none;
}
body:has([data-edit-run][contenteditable], [data-edit-run] [contenteditable])
  .builder-marks {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
  color: #cbe4ff;
}
[data-builder-toolbar] .builder-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  justify-content: center;
  flex-wrap: wrap;
}
[data-builder-toolbar] strong {
  padding: 0 8px;
  font-weight: 600;
}
[data-builder-toolbar] button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  padding: 6px;
  border-radius: 6px;
  color: white;
  cursor: pointer;
}
[data-builder-toolbar] button:hover,
[data-builder-toolbar] button[aria-expanded='true'] {
  background: #28528a;
}
[data-builder-toolbar] button:disabled {
  opacity: 0.35;
  cursor: default;
}
[data-builder-toolbar] svg {
  width: 17px;
  height: 17px;
}
[data-builder-toolbar] .builder-panel {
  width: min(420px, calc(100vw - 32px));
  padding: 10px 4px;
  max-height: 50vh;
  overflow: auto;
  border-bottom: 1px solid #ffffff30;
  margin-bottom: 6px;
}
[data-builder-toolbar] .builder-choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  margin: 10px 4px 0;
}
[data-builder-toolbar] .builder-choices button {
  background: #ffffff10;
  justify-content: start;
  text-align: left;
  padding: 8px;
}
[data-builder-toolbar] .builder-choices button:hover {
  background: #28528a;
}
[data-builder-toolbar] label {
  display: grid;
  gap: 4px;
  color: #b7d2f2;
  text-transform: capitalize;
}
[data-builder-toolbar] select {
  border-radius: 5px;
  background: #213351;
  color: white;
  min-width: 0;
  min-height: 36px;
  padding: 4px;
  width: 100%;
  text-transform: none;
}
[data-builder-toolbar] [role='status']:not(:empty) {
  padding: 6px 10px 3px;
  color: #cbe4ff;
  text-align: center;
  max-width: 350px;
}
[data-builder-toolbar] .builder-preview {
  flex-direction: column;
  gap: 5px;
}
[data-builder-toolbar] .builder-preview span {
  width: 100%;
  height: 86px;
  background: #f6f6f6 center / contain no-repeat;
  border-radius: 3px;
}
[data-builder-toolbar] input {
  display: block;
  width: calc(100% - 8px);
  border-radius: 5px;
  background: #213351;
  color: white;
  padding: 8px;
  margin: 10px 4px;
}
[data-builder-toolbar] .builder-outline button {
  width: 100%;
  gap: 12px;
  justify-content: start;
  text-align: left;
  overflow-wrap: anywhere;
}
[data-builder-toolbar] .builder-outline svg {
  flex: none;
  cursor: grab;
}
[data-builder-toolbar] .builder-outline [data-drop='true'] {
  background: #28528a;
  box-shadow: inset 0 2px #74bdff;
}
[data-builder-toolbar] .builder-outline span {
  font-family: monospace;
  color: #98bfea;
}
[data-builder-toolbar] small {
  margin-left: auto;
  color: #b7d2f2;
  flex-shrink: 0;
}
[data-builder-toolbar] .builder-preview small {
  margin: 0;
  font-size: 12px;
  line-height: 1.3;
  text-align: center;
  font-weight: 400;
}
[data-edit-media]:hover {
  outline: 2px solid #38a3ff;
  outline-offset: -2px;
  cursor: zoom-in;
}
@media (max-width: 480px) {
  [data-builder-toolbar] .builder-actions button[aria-label='Page outline'] {
    width: 100%;
  }
}
`
