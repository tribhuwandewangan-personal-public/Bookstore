import {
  Component,
  effect,
  inject,
  input,
  OnInit,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ColDef,
  GridApi,
  GridReadyEvent,
  IDatasource,
  IGetRowsParams,
  ModuleRegistry,
  AllCommunityModule,
  themeQuartz,
} from 'ag-grid-community';
import { HttpClient } from '@angular/common/http';
import { AgGridRequest, AgGridResponse } from '../../../core/models/ag-grid.model';
import { ConfigService } from '../../../core/services/config.service';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  selector: 'app-ag-grid-table',
  standalone: true,
  imports: [AgGridAngular],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './ag-grid-table.component.html',
})
export class AgGridTableComponent implements OnInit {
  private readonly http = inject(HttpClient);

  readonly theme = themeQuartz;

  // inputs
  readonly title = input('');
  readonly endpoint = input.required<string>();
  readonly columnDefs = input.required<ColDef[]>();
  readonly height = input('500px');
  readonly pageSize = input(20);
  readonly showAdd = input(true);
  private readonly configService = inject(ConfigService);
  private get baseUrl() {
    return `${this.configService.apiUrl}`;
  }

  // outputs
  readonly addClicked = output<void>();
  readonly rowClicked = output<any>();

  // state
  public gridApi = signal<GridApi | null>(null);

  readonly defaultColDef: ColDef = {
    sortable: true,
    filter: true,
    resizable: true,
    flex: 1,
    minWidth: 100,
  };

  datasource!: IDatasource;

  ngOnInit() {
    this.datasource = {
      getRows: (params: IGetRowsParams) => {
        const request: AgGridRequest = {
          startRow: params.startRow,
          endRow: params.endRow,
          filterModel: params.filterModel ?? {},
          sortModel:
            params.sortModel?.map((s) => ({
              colId: s.colId,
              sort: s.sort as 'asc' | 'desc',
            })) ?? [],
        };

        this.http
          .post<AgGridResponse<any>>(`${this.baseUrl}/${this.endpoint()}/query`, request)
          .subscribe({
            next: (res) => params.successCallback(res.rowData, res.rowCount),
            error: () => params.failCallback(),
          });
      },
    };
  }

  onGridReady(event: GridReadyEvent) {
    this.gridApi.set(event.api);
  }

  refresh() {
    const api = this.gridApi();
    console.log('refresh called, api:', api);
    if (!api) return;

    try {
      api.purgeInfiniteCache();
      console.log('purgeInfiniteCache called');
    } catch (e) {
      console.log('purge failed, trying refreshCells', e);
      api.refreshCells({ force: true });
    }
  }
}
