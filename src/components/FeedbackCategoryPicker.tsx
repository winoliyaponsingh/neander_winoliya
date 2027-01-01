import type { FeedbackCategory } from '../releases';

const categories: FeedbackCategory[] = ['Question', 'Suggestion', 'Required change'];

export function FeedbackCategoryPicker({ value, onChange }: {
  value?: FeedbackCategory;
  onChange: (category: FeedbackCategory | undefined) => void;
}) {
  return <fieldset className="feedback-categories">
    <legend className="sr-only">Feedback type (optional)</legend>
    <div className="feedback-chips">
      <button type="button" className="feedback-chip" aria-pressed={value === undefined}
        onClick={() => onChange(undefined)}>None</button>
      {categories.map((category) => <button key={category} type="button"
        className="feedback-chip" aria-pressed={value === category}
        onClick={() => onChange(value === category ? undefined : category)}>
        {category}
      </button>)}
    </div>
  </fieldset>;
}
