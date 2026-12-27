import { themeAlpine } from "ag-grid-community";

export const gridTheme = themeAlpine.withParams({
  accentColor: "var(--color-primary-600)",
  selectedRowBackgroundColor: "var(--color-primary-50)",
  borderColor: "var(--color-gray-200)",
  wrapperBorderRadius: 8,
});

export const gridLocale = {
  noRowsToShow: "아직 내용이 없습니다.",
  noMatchingRows: "검색 결과가 없습니다. 검색어를 바꿔 보세요.",
};
