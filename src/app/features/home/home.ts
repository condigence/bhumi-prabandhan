import { DecimalPipe } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/auth/auth';
import { Language } from '../../core/i18n/language';
import { PersonNamePipe } from '../../core/i18n/person-name-pipe';
import { TranslatePipe } from '../../core/i18n/translate-pipe';
import { Locale } from '../../core/i18n/translations';
import {
  Anshdar,
  AnshdaarSummary,
  DEFAULT_MOUJA,
  KhataPlot,
  LandData,
  NumberOrNA,
  OTHERS_LABEL,
} from '../../core/land/land-data';
import { LocationFilter, LocationSelection } from './location-filter/location-filter';

interface PieSlice extends AnshdaarSummary {
  percent: number;
  pathD: string;
  labelX: number;
  labelY: number;
  leaderX1: number;
  leaderY1: number;
  leaderX2: number;
  leaderY2: number;
  textAnchor: 'start' | 'end';
  explodeX: number;
  explodeY: number;
}

const CENTER = 120;
const PIE_RADIUS = 80;
const LEADER_INNER_RADIUS = 82;
const LEADER_OUTER_RADIUS = 94;
const LABEL_RADIUS = 98;
const EXPLODE_OFFSET = 8;

function polarToCartesian(radius: number, angleDeg: number): { x: number; y: number } {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(angleRad),
    y: CENTER + radius * Math.sin(angleRad),
  };
}

function numberOrZero(value: NumberOrNA): number {
  return value === 'NA' ? 0 : value;
}

/** True when the Raiyat holds a positive Dakhal share on the plot. */
function hasDakhalShare(plot: KhataPlot, name: string): boolean {
  return plot.dakhal.some((d) => d.name === name && d.share !== 'NA' && d.share > 0);
}

function buildPieSlices(summary: AnshdaarSummary[], total: number): PieSlice[] {
  let cumulativeAngle = 0;

  return summary.map((entry) => {
    const percent = total > 0 ? (entry.totalRakba / total) * 100 : 0;
    const sliceAngle = total > 0 ? (entry.totalRakba / total) * 360 : 0;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + sliceAngle;
    cumulativeAngle = endAngle;

    const start = polarToCartesian(PIE_RADIUS, startAngle);
    const end = polarToCartesian(PIE_RADIUS, endAngle);
    const largeArcFlag = sliceAngle > 180 ? 1 : 0;
    // A single arc can't draw a full circle (its start and end coincide), so a
    // 100% slice is drawn as two half-circle arcs instead.
    const pathD =
      sliceAngle >= 359.999
        ? `M ${CENTER - PIE_RADIUS} ${CENTER} A ${PIE_RADIUS} ${PIE_RADIUS} 0 1 1 ${CENTER + PIE_RADIUS} ${CENTER} A ${PIE_RADIUS} ${PIE_RADIUS} 0 1 1 ${CENTER - PIE_RADIUS} ${CENTER} Z`
        : `M ${CENTER} ${CENTER} L ${start.x} ${start.y} A ${PIE_RADIUS} ${PIE_RADIUS} 0 ${largeArcFlag} 1 ${end.x} ${end.y} Z`;

    const midAngle = startAngle + sliceAngle / 2;
    const leaderStart = polarToCartesian(LEADER_INNER_RADIUS, midAngle);
    const leaderEnd = polarToCartesian(LEADER_OUTER_RADIUS, midAngle);
    const label = polarToCartesian(LABEL_RADIUS, midAngle);
    const explode = polarToCartesian(EXPLODE_OFFSET, midAngle);

    return {
      ...entry,
      percent,
      pathD,
      labelX: label.x,
      labelY: label.y,
      leaderX1: leaderStart.x,
      leaderY1: leaderStart.y,
      leaderX2: leaderEnd.x,
      leaderY2: leaderEnd.y,
      textAnchor: label.x < CENTER ? 'end' : 'start',
      explodeX: explode.x - CENTER,
      explodeY: explode.y - CENTER,
    };
  });
}

@Component({
  imports: [FormsModule, DecimalPipe, RouterLink, LocationFilter, TranslatePipe, PersonNamePipe],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {
  private readonly auth = inject(Auth);
  private readonly landData = inject(LandData);
  private readonly router = inject(Router);
  protected readonly language = inject(Language);

  readonly mobileNumber = this.auth.mobileNumber;

  /** Settings/profile dropdown in the header (language switch, account, logout). */
  readonly settingsOpen = signal(false);
  private readonly settingsRef = viewChild<ElementRef<HTMLElement>>('settingsRef');

  @HostListener('document:click', ['$event'])
  protected onDocumentClick(event: MouseEvent): void {
    const el = this.settingsRef()?.nativeElement;
    if (this.settingsOpen() && el && !el.contains(event.target as Node)) {
      this.settingsOpen.set(false);
    }
  }

  toggleSettings(): void {
    this.settingsOpen.update((open) => !open);
  }

  setLocale(locale: Locale): void {
    this.language.setLocale(locale);
  }

  readonly anshdarList = signal<Anshdar[]>(this.landData.getAnshdarList());
  readonly topAnshdar = signal<Anshdar[]>(this.landData.getTopAnshdar());
  /** The son of Badai Tiwary clicked in the Anshdar pie, whose line is drilled into. */
  readonly drillAnshdarName = signal<string | null>(null);
  readonly resultAnshdaarSummary = signal(this.landData.getResultAnshdaarSummary());

  readonly selectedLocation = signal<LocationSelection | null>(null);

  /** Header subtitle for the selected location, e.g. "Mouja Gosaipur-109 · Thana No. 110 Shahpur Patti · …". */
  readonly locationSubtitle = computed<string>(() => {
    const location = this.selectedLocation();
    if (!location?.mouja) {
      return this.language.translate('home.selectLocationHint');
    }
    const { mouja, halka } = location;
    const t = (key: string): string => this.language.translate(key);
    const n = (name: string): string => this.language.transliterateName(name);
    const thana = [
      mouja.thanaNumber && `${t('home.thanaNoPrefix')} ${mouja.thanaNumber}`,
      mouja.thanaName && n(mouja.thanaName),
    ]
      .filter(Boolean)
      .join(' ');
    return [
      `${t('locationFilter.mouja')} ${n(mouja.mouja_name)}`,
      thana,
      halka && `${t('locationFilter.halka')} ${n(halka.halka_name)}`,
      `${t('locationFilter.anchal')} ${n(location.anchal)}`,
      `${t('locationFilter.district')} ${n(location.district)}`,
    ]
      .filter(Boolean)
      .join(' · ');
  });

  /** Mouja whose Khatiyan drives the Bhumi Vivaran card; falls back to the default until one is picked. */
  readonly selectedMoujaName = computed<string>(
    () => this.selectedLocation()?.mouja?.mouja_name ?? DEFAULT_MOUJA,
  );
  /** Display-only Hindi form of selectedMoujaName(); never used for data lookups. */
  readonly selectedMoujaDisplayName = computed<string>(() =>
    this.language.transliterateName(this.selectedMoujaName()),
  );
  readonly hasLandRecords = computed<boolean>(() =>
    this.landData.hasLandRecords(this.selectedMoujaName()),
  );
  readonly khatiyan = computed(() => this.landData.getMoujaKhatiyan(this.selectedMoujaName()));
  readonly khataPlots = computed<KhataPlot[]>(() =>
    this.landData.getKhataPlots(this.selectedMoujaName()),
  );

  readonly selectedKhataNo = signal('');
  readonly selectedRaiyat = signal<string | null>(null);
  readonly selectedKhesaraNo = signal('');
  readonly selectedAnshdarName = signal('');

  readonly khataNos = computed<string[]>(
    () => this.khatiyan()?.khata.map((k) => String(k.khata_number)) ?? [],
  );

  /** Raiyat of the selected Khata (all Khata when none selected), plus OTHERS when they hold Dakhal. */
  readonly raiyatNames = computed<string[]>(() => {
    const khataNo = this.selectedKhataNo();
    const khata = (this.khatiyan()?.khata ?? []).filter(
      (k) => !khataNo || String(k.khata_number) === khataNo,
    );
    const names = [...new Set(khata.flatMap((k) => k.raiyat_name))];
    const othersHoldDakhal = this.plotsForKhata(khataNo).some((p) =>
      hasDakhalShare(p, OTHERS_LABEL),
    );
    return othersHoldDakhal ? [...names, OTHERS_LABEL] : names;
  });

  /**
   * Successors (per the Vanshawali family tree) of the selected Raiyat, or of
   * every Raiyat of the selected Khata when no Raiyat is selected. The Raiyat
   * themselves are picked from the Raiyat Name filter, not here.
   */
  readonly anshdarOptions = computed<Anshdar[]>(() => {
    const raiyat = this.selectedRaiyat();
    const raiyatNames = raiyat ? [raiyat] : this.raiyatNames();
    return raiyatNames.flatMap((name) => this.landData.getSuccessors(name));
  });

  readonly selectedAnshdar = computed<Anshdar | null>(
    () => this.anshdarList().find((a) => a.name === this.selectedAnshdarName()) ?? null,
  );

  /**
   * The selected Anshdar's estimated Rakba in the filtered records: their
   * Raiyat's Dakhal share scaled by the Anshdar's part of that Raiyat's Ansh
   * (e.g. Vasudev holds 1/12 of Paramhans' 1/3, so a quarter of it).
   */
  readonly selectedAnshdarEstimatedRakba = computed<number>(
    () => Math.round(this.selectedRaiyatShareTotal() * this.selectedAnshdarRatio() * 100) / 100,
  );

  /** The selected Anshdar's part of their Raiyat's Ansh (0 when none selected). */
  private readonly selectedAnshdarRatio = computed<number>(() => {
    const anshdar = this.selectedAnshdar();
    const raiyat = anshdar && this.anshdarList().find((a) => a.name === anshdar.raiyat);
    return anshdar && raiyat ? anshdar.share_percentage / raiyat.share_percentage : 0;
  });

  /** Khesara / Plot numbers under the selected Khata and Raiyat. */
  readonly khesaraNos = computed<string[]>(() => {
    const raiyat = this.selectedRaiyat();
    const plots = this.plotsForKhata(this.selectedKhataNo()).filter(
      (p) => !raiyat || hasDakhalShare(p, raiyat),
    );
    return [...new Set(plots.map((p) => String(p.khesara_no)))].sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true }),
    );
  });

  readonly filteredKhataPlots = computed<KhataPlot[]>(() => {
    const raiyat = this.selectedRaiyat();
    const khesaraNo = this.selectedKhesaraNo();
    return this.plotsForKhata(this.selectedKhataNo()).filter(
      (p) =>
        (!khesaraNo || String(p.khesara_no) === khesaraNo) &&
        (!raiyat || hasDakhalShare(p, raiyat)),
    );
  });

  readonly filteredTotalRakba = computed<number>(() =>
    this.filteredKhataPlots().reduce((sum, p) => sum + numberOrZero(p.totalRakabaDecimal), 0),
  );

  readonly selectedRaiyatShareTotal = computed<number>(() => {
    const raiyat = this.selectedRaiyat();
    if (!raiyat) {
      return 0;
    }
    return this.filteredKhataPlots().reduce((sum, p) => {
      const share = p.dakhal.find((d) => d.name === raiyat)?.share ?? 0;
      return sum + numberOrZero(share);
    }, 0);
  });

  readonly anshdaarBreakdown = computed<AnshdaarSummary[]>(() =>
    this.landData.getRaiyatRakbaBreakdown(this.khatiyan(), this.khataPlots()),
  );

  readonly breakdownTotalRakba = computed<number>(() =>
    this.anshdaarBreakdown().reduce((sum, a) => sum + a.totalRakba, 0),
  );

  readonly pieSlices = computed<PieSlice[]>(() =>
    buildPieSlices(this.anshdaarBreakdown(), this.breakdownTotalRakba()),
  );

  /**
   * Rakba distribution of only the records matching the Khata / Raiyat /
   * Khesara / Anshdar filters. With an Anshdar selected, their Raiyat's slice
   * is split into the Anshdar's estimated part and the rest of that Raiyat's line.
   */
  readonly filteredBreakdown = computed<AnshdaarSummary[]>(() => {
    const breakdown = this.landData.getRaiyatRakbaBreakdown(
      this.khatiyan(),
      this.filteredKhataPlots(),
    );
    const anshdar = this.selectedAnshdar();
    const ratio = this.selectedAnshdarRatio();
    if (!anshdar || ratio >= 1) {
      return breakdown;
    }
    const round2 = (value: number): number => Math.round(value * 100) / 100;
    return breakdown.flatMap((slice) => {
      if (slice.name !== anshdar.raiyat) {
        return [slice];
      }
      const anshdarRakba = round2(slice.totalRakba * ratio);
      return [
        { name: anshdar.name, totalRakba: anshdarRakba, colorCode: slice.colorCode },
        {
          name: `Rest of ${slice.name} line`,
          totalRakba: round2(slice.totalRakba - anshdarRakba),
          colorCode: `${slice.colorCode}66`,
        },
      ].filter((s) => s.totalRakba > 0);
    });
  });

  readonly filteredBreakdownTotal = computed<number>(() =>
    this.filteredBreakdown().reduce((sum, a) => sum + a.totalRakba, 0),
  );

  readonly filteredPieSlices = computed<PieSlice[]>(() =>
    buildPieSlices(this.filteredBreakdown(), this.filteredBreakdownTotal()),
  );

  /** Badai Tiwary's sons (anshdar.json), each sized by their Dakhal in the selected Mouja. */
  readonly topAnshdarBreakdown = computed<AnshdaarSummary[]>(() => {
    const overall = this.anshdaarBreakdown();
    return this.topAnshdar()
      .map((a) => {
        const slice = overall.find((s) => s.name === a.name);
        return {
          name: a.name,
          totalRakba: slice?.totalRakba ?? 0,
          colorCode: slice?.colorCode ?? '#9aa0a6',
        };
      })
      .filter((s) => s.totalRakba > 0);
  });

  readonly topAnshdarTotal = computed<number>(() =>
    this.topAnshdarBreakdown().reduce((sum, s) => sum + s.totalRakba, 0),
  );

  readonly topAnshdarSlices = computed<PieSlice[]>(() =>
    buildPieSlices(this.topAnshdarBreakdown(), this.topAnshdarTotal()),
  );

  readonly drillAnshdar = computed<Anshdar | null>(
    () => this.topAnshdar().find((a) => a.name === this.drillAnshdarName()) ?? null,
  );

  /** Anshdar in the drill-down file for the clicked son (e.g. anshdar-1-2.json for Paramhans), if any. */
  readonly drillDownList = computed<Anshdar[] | null>(() => {
    const anshdar = this.drillAnshdar();
    return anshdar ? this.landData.getDrillDownAnshdar(anshdar.nodeId) : null;
  });

  /** "Jainarayan Tiwary" for anshdar-1-2.json: whose sons the drill-down shows. */
  readonly drillDownFatherName = computed<string>(() => {
    const name =
      this.drillDownList()?.[0]
        ?.fatherName.replace(/\(.*\)/, '')
        .trim() ?? '';
    return name ? this.language.transliterateName(name) : '';
  });

  /** True when every drill-down Anshdar has a recorded rakaba to split by. */
  readonly drillDownByRakba = computed<boolean>(
    () => !!this.drillDownList()?.every((a) => a.totalRakabaDecimal !== 'NA'),
  );

  readonly drillDownMethodLabel = computed<string>(() =>
    this.language.translate(this.drillDownByRakba() ? 'home.byRakba' : 'home.byShare'),
  );

  /**
   * The clicked son's Dakhal split among the drill-down Anshdar in proportion
   * to their recorded rakaba (51.5 / 51.5 / 44 / 44 in anshdar-1-2.json), or
   * to their inheritance share when a rakaba is missing.
   */
  readonly drillDownBreakdown = computed<AnshdaarSummary[]>(() => {
    const list = this.drillDownList();
    const parent = this.topAnshdarBreakdown().find((s) => s.name === this.drillAnshdarName());
    if (!list?.length || !parent) {
      return [];
    }
    const weight = (a: Anshdar): number =>
      this.drillDownByRakba() ? numberOrZero(a.totalRakabaDecimal) : a.share_percentage;
    const weightSum = list.reduce((sum, a) => sum + weight(a), 0);
    if (weightSum === 0) {
      return [];
    }
    return list.map((a, i) => ({
      name: a.name,
      totalRakba: Math.round(((parent.totalRakba * weight(a)) / weightSum) * 100) / 100,
      colorCode: this.landData.getAnshdarColor(a.name, i),
    }));
  });

  readonly drillDownTotal = computed<number>(() =>
    this.drillDownBreakdown().reduce((sum, s) => sum + s.totalRakba, 0),
  );

  readonly drillDownSlices = computed<PieSlice[]>(() =>
    buildPieSlices(this.drillDownBreakdown(), this.drillDownTotal()),
  );

  readonly excessDakhalPlots = computed<string[]>(() =>
    this.landData.getExcessDakhalPlots(this.khataPlots()),
  );

  readonly filteredExcessDakhalPlots = computed<string[]>(() =>
    this.landData.getExcessDakhalPlots(this.filteredKhataPlots()),
  );

  /** Filtered-pie slice of the selected Anshdar (or else Raiyat), for the table's Dakhal Rakba row. */
  readonly selectedDakhalSlice = computed<PieSlice | null>(() => {
    const name = this.selectedAnshdarName() || this.selectedRaiyat();
    return (name && this.filteredPieSlices().find((s) => s.name === name)) || null;
  });

  /** Human-readable summary of the active filters, for the filtered pie's subtitle. */
  readonly activeFilterSummary = computed<string>(() => {
    const t = (key: string): string => this.language.translate(key);
    const n = (name: string): string => this.language.transliterateName(name);
    const parts = [
      this.selectedKhataNo() && `${t('home.khataPrefix')} ${this.selectedKhataNo()}`,
      this.selectedRaiyat() && `${t('home.raiyatPrefix')} ${n(this.selectedRaiyat()!)}`,
      this.selectedKhesaraNo() && `${t('home.khesaraPrefix')} ${this.selectedKhesaraNo()}`,
      this.selectedAnshdarName() && `${t('home.anshdarPrefix')} ${n(this.selectedAnshdarName())}`,
    ].filter(Boolean);
    return parts.length ? parts.join(' · ') : t('home.noFiltersSelected');
  });

  onLocationChange(location: LocationSelection | null): void {
    this.selectedLocation.set(location);
    this.resetKhataFilter();
  }

  onKhataNoChange(value: string): void {
    this.selectedKhataNo.set(value);
    // Drop Raiyat / Khesara selections that don't exist under the newly chosen Khata.
    const raiyat = this.selectedRaiyat();
    if (raiyat && !this.raiyatNames().includes(raiyat)) {
      this.setRaiyat(null);
    }
    this.dropStaleKhesara();
  }

  onKhesaraNoChange(value: string): void {
    this.selectedKhesaraNo.set(value);
  }

  onRaiyatChange(value: string): void {
    this.setRaiyat(value || null);
    this.dropStaleKhesara();
  }

  /** Picking an Anshdar filters the records to the Raiyat their share descends from. */
  onAnshdarChange(value: string): void {
    this.selectedAnshdarName.set(value);
    const anshdar = this.selectedAnshdar();
    if (anshdar) {
      this.selectedRaiyat.set(anshdar.raiyat);
    }
    this.dropStaleKhesara();
  }

  resetKhataFilter(): void {
    this.selectedKhataNo.set('');
    this.selectedRaiyat.set(null);
    this.selectedKhesaraNo.set('');
    this.selectedAnshdarName.set('');
  }

  toggleRaiyat(name: string): void {
    this.setRaiyat(this.selectedRaiyat() === name ? null : name);
    this.dropStaleKhesara();
  }

  clearRaiyatFilter(): void {
    this.setRaiyat(null);
  }

  /** Clicking a son in the Anshdar pie opens (or closes) the drill-down pie for his line. */
  toggleDrillDown(name: string): void {
    this.drillAnshdarName.update((current) => (current === name ? null : name));
  }

  clearAnshdarFilter(): void {
    this.selectedAnshdarName.set('');
  }

  /** Dakhal holders with a share on this plot (zero shares hidden, "NA" kept). */
  dakhalHolders(plot: KhataPlot): KhataPlot['dakhal'] {
    return plot.dakhal.filter((d) => d.share === 'NA' || d.share > 0);
  }

  plotNote(plot: KhataPlot): string {
    return [
      plot.plot_type && `${this.language.translate('home.plotTypePrefix')} ${plot.plot_type}`,
      plot.landMark,
      plot.comments,
    ]
      .filter(Boolean)
      .join(' · ');
  }

  private plotsForKhata(khataNo: string): KhataPlot[] {
    const plots = this.khataPlots();
    return khataNo ? plots.filter((p) => String(p.khata_number) === khataNo) : plots;
  }

  /** Sets the Raiyat filter, dropping an Anshdar selection that belongs to another Raiyat. */
  private setRaiyat(raiyat: string | null): void {
    this.selectedRaiyat.set(raiyat);
    const anshdar = this.selectedAnshdarName();
    if (anshdar && !this.anshdarOptions().some((a) => a.name === anshdar)) {
      this.selectedAnshdarName.set('');
    }
  }

  private dropStaleKhesara(): void {
    if (!this.khesaraNos().includes(this.selectedKhesaraNo())) {
      this.selectedKhesaraNo.set('');
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
