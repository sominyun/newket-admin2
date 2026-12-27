import { Alert, Button, Spinner } from "flowbite-react";
import { useMemo } from "react";

import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule,
  type ColDef,
  type ICellRendererParams,
} from "ag-grid-community";
import { gridLocale, gridTheme } from "./gridTheme";

type RowId = string | number;

type ReadOnlyGridTableProps<T extends object> = {
  rowData: T[];
  columns: ColDef<T>[];
  searchText: string;

  getRowId: (row: T) => RowId;
  onRowClick?: (row: T) => void;
  onDelete?: (row: T) => void;

  loading?: boolean;
  error?: string | null;
  onDismissError?: () => void;
};

export function ReadOnlyGridTable<T extends object>({
  rowData,
  columns,
  searchText,
  getRowId,
  onRowClick,
  onDelete,
  loading = false,
  error = null,
  onDismissError,
}: ReadOnlyGridTableProps<T>) {
  const columnDefs = useMemo<ColDef<T>[]>(() => {
    const deleteColumn: ColDef<T>[] = onDelete
      ? [
          {
            colId: "delete",
            headerName: "",
            editable: false,
            sortable: false,
            resizable: false,
            width: 100,
            flex: 0,
            headerClass: "ag-header-cell-center",
            cellStyle: {
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            },
            cellRenderer: (params: ICellRendererParams<T>) => {
              if (!params.data) return null;

              return (
                <Button
                  size="xs"
                  color="light"
                  onClick={(event) => {
                    // 삭제 버튼 클릭 시 수정 페이지로 이동하지 않게 함
                    event.stopPropagation();
                    onDelete(params.data!);
                  }}
                >
                  삭제
                </Button>
              );
            },
          },
        ]
      : [];

    return [...columns, ...deleteColumn];
  }, [columns, onDelete]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="xl" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <Alert color="failure" onDismiss={onDismissError}>
          {error}
        </Alert>
      )}

      <div style={{ height: "calc(100vh - 300px)", width: "100%" }}>
        <AgGridReact<T>
          modules={[AllCommunityModule]}
          theme={gridTheme}
          localeText={gridLocale}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={{
            editable: false,
            sortable: true,
            resizable: true,
            flex: 1,
            minWidth: 100,
            cellStyle: {
              display: "flex",
              alignItems: "center",
              fontSize: "12px",
            },
          }}
          rowHeight={45}
          quickFilterText={searchText}
          getRowId={(params) => String(getRowId(params.data))}
          onCellClicked={(event) => {
            // 삭제 컬럼은 수정 화면 이동 대상에서 제외
            if (event.column.getColId() === "delete") return;

            if (event.data) {
              onRowClick?.(event.data);
            }
          }}
        />
      </div>
    </div>
  );
}
