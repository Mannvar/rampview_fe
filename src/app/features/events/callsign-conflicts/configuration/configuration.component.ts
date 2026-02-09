import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, FormControl } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CallsignConfigService } from '../../../../core/services/callsign-config.service';
import { BreadcrumbItem } from '../../../../shared/components/breadcrumb/breadcrumb.component';
import {
  CallsignGlobalParameter,
  CallsignStationOverride,
  SaveCallsignConfigRequest
} from '../../../../core/models/callsign-config.models';

@Component({
  selector: 'app-callsign-configuration',
  templateUrl: './configuration.component.html',
  styleUrls: ['./configuration.component.scss']
})
export class CallsignConfigurationComponent implements OnInit {
  @Input() breadcrumbMenu: string = '';
  @Input() breadcrumbPage: string = '';
  @Output() backClicked = new EventEmitter<void>();
  get breadcrumbItems(): BreadcrumbItem[] {
    const items: BreadcrumbItem[] = [];
    if (this.breadcrumbMenu) {
      items.push({ label: this.breadcrumbMenu });
    }
    if (this.breadcrumbPage) {
      items.push({ label: this.breadcrumbPage });
    }
    return items;
  }

  searchCriteriaCollapsed = false;


  configForm!: FormGroup;
  loading = false;
  saving = false;

  private globalControls!: () => FormGroup<{
    key: FormControl<string>;
    value: FormControl<number | string>;
  }>;

  private overrideControls!: () => FormGroup<{
    iata: FormControl<string>;
    icao: FormControl<string>;
    name: FormControl<string>;
    overlapMinutes: FormControl<number>;
    inOutMinutes: FormControl<number>;
    outMinutes: FormControl<number>;
    inMinutes: FormControl<number>;
    overlapDayFlag: FormControl<boolean>;
    inOutDayFlag: FormControl<boolean>;
    outDayFlag: FormControl<boolean>;
    inDayFlag: FormControl<boolean>;
  }>;

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private configService: CallsignConfigService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  initForm(): void {
    this.configForm = this.fb.group({
      globals: this.fb.array<FormGroup<any>>([]),
      overrides: this.fb.array<FormGroup<any>>([])
    });

    // Helpers to keep typed FormGroups for getRawValue() compatibility
    this.globalControls = () =>
      this.fb.group({
        key: this.fb.nonNullable.control<string>({ value: '', disabled: true }),
        value: this.fb.nonNullable.control<number | string>('', {
          validators: [Validators.required, Validators.min(0)]
        })
      });

    this.overrideControls = () =>
      this.fb.group({
        iata: this.fb.nonNullable.control<string>('', {
          validators: [Validators.required, Validators.maxLength(3)]
        }),
        icao: this.fb.nonNullable.control<string>('', {
          validators: [Validators.required, Validators.maxLength(4)]
        }),
        name: this.fb.nonNullable.control<string>('', { validators: [Validators.required] }),
        overlapMinutes: this.fb.nonNullable.control<number>(0, {
          validators: [Validators.required, Validators.min(0)]
        }),
        inOutMinutes: this.fb.nonNullable.control<number>(0, {
          validators: [Validators.required, Validators.min(0)]
        }),
        outMinutes: this.fb.nonNullable.control<number>(0, {
          validators: [Validators.required, Validators.min(0)]
        }),
        inMinutes: this.fb.nonNullable.control<number>(0, {
          validators: [Validators.required, Validators.min(0)]
        }),
        overlapDayFlag: this.fb.nonNullable.control<boolean>(false),
        inOutDayFlag: this.fb.nonNullable.control<boolean>(false),
        outDayFlag: this.fb.nonNullable.control<boolean>(false),
        inDayFlag: this.fb.nonNullable.control<boolean>(false)
      });
  }

  get globals(): FormArray<
    FormGroup<{
      key: FormControl<string>;
      value: FormControl<number | string>;
    }>
  > {
    return this.configForm.get('globals') as FormArray<
      FormGroup<{
        key: FormControl<string>;
        value: FormControl<number | string>;
      }>
    >;
  }

  get overrides(): FormArray<
    FormGroup<{
      iata: FormControl<string>;
      icao: FormControl<string>;
      name: FormControl<string>;
      overlapMinutes: FormControl<number>;
      inOutMinutes: FormControl<number>;
      outMinutes: FormControl<number>;
      inMinutes: FormControl<number>;
      overlapDayFlag: FormControl<boolean>;
      inOutDayFlag: FormControl<boolean>;
      outDayFlag: FormControl<boolean>;
      inDayFlag: FormControl<boolean>;
    }>
  > {
    return this.configForm.get('overrides') as FormArray<
      FormGroup<{
        iata: FormControl<string>;
        icao: FormControl<string>;
        name: FormControl<string>;
        overlapMinutes: FormControl<number>;
        inOutMinutes: FormControl<number>;
        outMinutes: FormControl<number>;
        inMinutes: FormControl<number>;
        overlapDayFlag: FormControl<boolean>;
        inOutDayFlag: FormControl<boolean>;
        outDayFlag: FormControl<boolean>;
        inDayFlag: FormControl<boolean>;
      }>
    >;
  }

  private buildGlobalRow(param?: Partial<CallsignGlobalParameter>): FormGroup {
    const group = this.globalControls();
    group.patchValue({
      key: param?.key || '',
      value: param?.value ?? ''
    });
    return group;
  }

  private buildOverrideRow(ovr?: Partial<CallsignStationOverride>): FormGroup {
    const group = this.overrideControls();
    group.patchValue({
      iata: ovr?.iata || '',
      icao: ovr?.icao || '',
      name: ovr?.name || '',
      overlapMinutes: ovr?.overlapMinutes ?? 0,
      inOutMinutes: ovr?.inOutMinutes ?? 0,
      outMinutes: ovr?.outMinutes ?? 0,
      inMinutes: ovr?.inMinutes ?? 0,
      overlapDayFlag: ovr?.overlapDayFlag ?? false,
      inOutDayFlag: ovr?.inOutDayFlag ?? false,
      outDayFlag: ovr?.outDayFlag ?? false,
      inDayFlag: ovr?.inDayFlag ?? false
    });
    return group;
  }

  loadData(): void {
    this.loading = true;
    this.configService.getConfig().subscribe({
      next: (data) => {
        this.globals.clear();
        data.globals.forEach(g => this.globals.push(this.buildGlobalRow(g)));

        this.overrides.clear();
        data.overrides.forEach(o => this.overrides.push(this.buildOverrideRow(o)));

        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load callsign config', err);
        this.snackBar.open('Failed to load configuration', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  addOverride(): void {
    this.overrides.push(this.buildOverrideRow());
  }

  removeOverride(index: number): void {
    this.overrides.removeAt(index);
  }

  onSubmit(): void {
    if (this.configForm.invalid) {
      this.configForm.markAllAsTouched();
      return;
    }

    const payload: SaveCallsignConfigRequest = {
      globals: this.globals.getRawValue(),
      overrides: this.overrides.getRawValue()
    };

    this.saving = true;
    this.configService.saveConfig(payload).subscribe({
      next: () => {
        this.snackBar.open('Callsign configuration saved', 'Close', { duration: 3000 });
        this.saving = false;
      },
      error: (err) => {
        console.error('Failed to save callsign config', err);
        this.snackBar.open('Failed to save configuration', 'Close', { duration: 3000 });
        this.saving = false;
      }
    });
  }

  onReset(): void {
    this.loadData();
  }
}
