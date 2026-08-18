export type Theme = 'light' | 'dark';
export type CourseStatus = 'draft' | 'review' | 'published' | 'archived';
export type LearningStatus = 'not-started' | 'in-progress' | 'completed' | 'review-needed' | 'mastered';

export interface CourseMetadata {
  id: string; version: string; slug: string; status: CourseStatus; defaultLocale: string;
  title: string; subtitle?: string; description?: string; instrument?: string;
  level?: { minimum: string; maximum: string };
}
export interface CourseAsset {
  id: string; type: 'audio' | 'image' | 'video' | 'musicxml' | 'document'; src: string; mimeType: string;
  title?: string; durationSeconds?: number; license?: { type: string; attribution?: string | null }; checksum?: string;
}
export interface BlockBase<TType extends string, TContent = undefined> {
  id: string; type: TType; required?: boolean; visibility?: { condition: 'always' | string };
  referenceIds?: string[]; content: TContent;
}
export type HeadingBlock = BlockBase<'heading', { level: 2 | 3 | 4; text: string }>;
export type TextBlock = BlockBase<'text', { format: 'markdown'; body: string }>;
export type CalloutBlock = BlockBase<'callout', { variant: 'note' | 'tip' | 'insight' | 'important' | 'warning' | 'common-mistake' | 'listen-for'; title: string; body: string }>;
export type DividerBlock = BlockBase<'divider', Record<string, never>>;
export type TableBlock = BlockBase<'table', { caption?: string; columns: { key: string; label: string }[]; rows: Record<string, string>[] }>;
export interface ComparisonItem { id?: string; label: string; description?: string; formula?: string[]; notes?: string[]; tablature?: string; highlighted?: boolean }
export type ComparisonBlock = BlockBase<'comparison', { layout: 'side-by-side' | 'stacked'; title?: string; items: ComparisonItem[]; highlightDifferences?: boolean }>;
export type FretboardBlock = BlockBase<'fretboard', { title?: string; instrument?: 'guitar'; tuning?: string[]; fretRange: { from: number; to: number }; tonic: string; collection: { type: 'scale' | 'mode' | 'arpeggio'; formula?: string[]; referenceId?: string }; display?: { labelMode?: 'degree' | 'note'; showAllPositions?: boolean; colorByFunction?: boolean; rootEmphasis?: boolean; emphasizeDegrees?: string[] }; controls?: { allowLabelModeChange?: boolean; allowKeyChange?: boolean; allowPositionFilter?: boolean; allowPlayback?: boolean } }>;
export type ChordDiagramBlock = BlockBase<'chord-diagram', { name: string; frets: Array<number | 'x'>; fingers?: Array<number | null>; notes?: Array<string | null>; degrees?: Array<string | null> }>;
export interface TablatureNote { string: number; fret: number; note?: string; degree?: string }
export type TablatureBlock = BlockBase<'tablature', { title?: string; instrument: 'guitar'; tuning: string[]; timeSignature?: string; tempo?: number; text?: string; display?: { notation?: boolean; tablature?: boolean; showNoteNames?: boolean; showIntervals?: boolean }; measures?: { beats: { duration: string; notes: TablatureNote[] }[] }[]; assetId?: string }>;
export type AudioBlock = BlockBase<'audio', { assetId: string; title: string; transcript?: string; loop?: { enabled: boolean; startSeconds?: number; endSeconds?: number }; playbackRates?: number[] }>;
export type BackingTrackBlock = BlockBase<'backing-track', { assetId: string; title: string; key?: string; tempo?: number; timeSignature?: string; chords?: { symbol: string; bars: number }[]; loop?: boolean; controls?: { tempo?: boolean; transpose?: boolean; chordDisplay?: boolean; countIn?: boolean } }>;
export type MetronomeBlock = BlockBase<'metronome', { initialBpm: number; minimumBpm: number; maximumBpm: number; accentPattern?: number[]; subdivision?: string; allowTapTempo?: boolean }>;
export type TimerBlock = BlockBase<'timer', { durationSeconds: number; title: string; instructions?: string }>;
export interface PracticeStep { id: string; title: string; description: string }
export type PracticeBlock = BlockBase<'practice', { title: string; durationMinutes?: number; instructions?: string[]; steps?: PracticeStep[]; tempo?: { start: number; minimum?: number; maximum?: number; target?: number; increment?: number }; configuration?: { tempo?: { start: number; target?: number; increment?: number }; repetitions?: number; keys?: string[] }; evidence?: { type: string }; successCriteria: string[] }>;
export interface QuizQuestion { id: string; type: 'single-choice' | 'multiple-choice'; prompt: string; options: { id: string; label: string }[]; correctOptionIds: string[]; feedback?: { correct: string; incorrect: string } }
export type QuizBlock = BlockBase<'quiz', { questions: QuizQuestion[]; passingScore: number; attempts?: { maximum: number | null; showAnswersAfterAttempt: boolean } }>;
export type SelfAssessmentBlock = BlockBase<'self-assessment', { prompt: string; scale: { value: number; label: string }[] }>;
export type ChecklistBlock = BlockBase<'checklist', { title?: string; items: { id: string; label: string; required?: boolean }[] }>;
export interface UnknownBlock { id: string; type: string; required?: boolean; content?: unknown; [key: string]: unknown }
export type KnownCourseBlock = HeadingBlock | TextBlock | CalloutBlock | DividerBlock | TableBlock | ComparisonBlock | FretboardBlock | ChordDiagramBlock | TablatureBlock | AudioBlock | BackingTrackBlock | MetronomeBlock | TimerBlock | PracticeBlock | QuizBlock | SelfAssessmentBlock | ChecklistBlock;
export type CourseBlock = KnownCourseBlock | UnknownBlock;

export interface Lesson { id: string; type: 'lesson'; title: string; subtitle?: string; estimatedMinutes: number; difficulty?: string; objectives: string[]; blocks: CourseBlock[]; completion: { strategy: 'all-required' | 'manual'; requiredBlockIds?: string[] } }
export interface CourseUnit { id: string; type: 'unit'; title: string; summary?: string; lessons: Lesson[] }
export interface CourseModule { id: string; type: 'module'; order: number; title: string; summary?: string; estimatedMinutes?: number; learningObjectives: string[]; prerequisites?: { type: 'module'; id: string; requirement: string }[]; units: CourseUnit[] }
export interface CoursePackage {
  schemaVersion: string; course: CourseMetadata;
  settings?: { navigation?: { progressionMode: 'open' | 'guided' | 'locked'; allowPreviewLockedContent?: boolean; allowManualLessonSelection?: boolean }; defaultInstrument?: { strings: number; tuning: string[]; fretCount: number }; review?: { enabled: boolean; strategy: 'spaced-repetition'; intervalsDays: number[]; eligibleBlockTypes: string[] } };
  modules: CourseModule[]; assets: CourseAsset[];
  library?: { scales?: MusicalCollection[]; chords?: MusicalCollection[]; modes?: MusicalCollection[] };
  glossary?: { terms: { id: string; term: string; aliases?: string[]; shortDefinition: string; definition: string; relatedTermIds?: string[] }[] };
  migrations?: ProgressMigration[];
}
export interface MusicalCollection { id: string; name: string; formula: string[]; semitones?: number[]; [key: string]: unknown }
export interface ProgressMigration { fromCourseVersion: string; toCourseVersion: string; idMappings: Record<string, string>; removedIds: string[] }
export interface LoadedCoursePackage { source: 'bundled' | 'file' | 'url'; raw: unknown; loadedAt: string; sourceLabel: string }
export interface LessonLocation { moduleId: string; unitId: string; index: number }
export interface NormalizedCourse { raw: CoursePackage; modulesById: Record<string, CourseModule>; unitsById: Record<string, CourseUnit>; lessonsById: Record<string, Lesson>; blocksById: Record<string, CourseBlock>; assetsById: Record<string, CourseAsset>; lessonLocations: Record<string, LessonLocation>; orderedModuleIds: string[]; orderedLessonIds: string[] }
export interface CourseSummary { id: string; title: string; version: string; moduleCount: number; lessonCount: number }
export interface FretboardNote { string: string; fret: number; note: string; degree: string; route?: boolean }
export interface LessonData { moduleLabel: string; lessonLabel: string; eyebrow: string; title: string; titleAccent: string; introduction: string; outcome: string; duration: string; level: string }
export interface ModuleProgress { id: string; order: number; title: string; progress?: string; status: 'done' | 'current' | 'available' | 'locked' }
