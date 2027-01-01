import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { releases } from './releases';
import type { Decision, FeedbackCategory, Release } from './releases';
import { currentStatus, recordReview, resetReviews, setFeedbackResolved, useFeedbackResolutions, useReviews } from './reviews';
import { approvalRequiredCount, feedbackCounts, releaseFeedback } from './feedback';
import { ReleaseOverview } from './components/ReleaseOverview';
import { ProfileMenu } from './components/ProfileMenu';
import { ReleaseInformation } from './components/ReleaseInformation';
import { SplitReview } from './components/SplitReview';
import { FeedbackCategoryPicker } from './components/FeedbackCategoryPicker';
import { FeedbackCount } from './components/FeedbackCount';
import { ApprovalWarning } from './components/ApprovalWarning';
import { DateLabel, Icon, PriorityIndicator, StatusBadge } from './components/ui';
import { Avatar } from './components/Avatar';
import { defaultFilters, selectReleases, selectReviewQueue } from './release-view';
import type { ReleaseFilters } from './release-view';
import { parseRoute, releaseHref } from './routes';
import './styles.css';

function useRoute() {
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => {
    const update = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return route;
}

function App() {
  const route = useRoute();
  const reviews = useReviews();
  const resolutions = useFeedbackResolutions();
  const [filters, setFilters] = useState<ReleaseFilters>(defaultFilters);
  const [resetNotice, setResetNotice] = useState('');
  const [reviewDrafts, setReviewDrafts] = useState<Record<string, string>>({});
  const [categoryDrafts, setCategoryDrafts] = useState<Record<string, FeedbackCategory | undefined>>({});
  const main = useRef<HTMLElement>(null);
  const { isOverview, releaseId, splitView } = parseRoute(route);
  const release = releases.find(({ id }) => id === releaseId);
  const isSplitView = splitView && Boolean(release);
  const statusFor = (item: Release) => currentStatus(item, reviews);
  const reviewOrder = selectReleases(releases, defaultFilters, statusFor);
  const firstReview = reviewOrder[0];

  useEffect(() => {
    document.title = release ? `${release.title} | Release Desk` : 'Release Desk';
    window.scrollTo(0, 0);
    if (route) main.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [route, release]);

  function resetDemo() {
    if (!window.confirm('Reset all demo review decisions, added comments, and feedback states?')) return;
    resetReviews();
    setFilters(defaultFilters);
    setReviewDrafts({});
    setCategoryDrafts({});
    setResetNotice('Demo data reset.');
    if (!isOverview) window.location.hash = '#/';
  }

  const detail = release && <ReleaseDetail key={release.id} release={release}
    reviewMode={isSplitView}
    comment={reviewDrafts[release.id] ?? ''}
    onCommentChange={(comment) => setReviewDrafts((drafts) => ({ ...drafts, [release.id]: comment }))}
    category={categoryDrafts[release.id]}
    onCategoryChange={(category) => setCategoryDrafts((drafts) => ({ ...drafts, [release.id]: category }))}
  />;

  return <div className={`app${release ? ' app--review' : ''}`}>
    <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); main.current?.focus(); }}>Skip to content</a>
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#/"><span className="brand-mark"><Icon name="layers" /></span>Release Desk</a>
        <nav className="header-actions" aria-label="Review mode">
          <a className="button secondary-button" href={releaseHref(release?.id ?? firstReview.id, !isSplitView)}><Icon name={isSplitView ? 'close' : 'columns'} />{isSplitView ? 'Exit review mode' : 'Review mode'}</a>
        </nav>
        <ProfileMenu />
      </div>
    </header>
    <main ref={main} id="main-content" tabIndex={-1} className={`main${release ? ' main--review' : ''}${isSplitView ? ' main--split' : ''}`}>
      <p className="reset-notice" role="status">{resetNotice}</p>
      {isOverview && <ReleaseOverview filters={filters} onChange={setFilters} statusFor={statusFor}
        unresolvedFor={(item) => feedbackCounts(item, reviews, resolutions).unresolved} />}
      {release && <>
        <div className="review-view-toolbar">
          <a className="back-link" href="#/"><Icon name="back" /><span>Back to releases</span></a>
        </div>
        {isSplitView ? <SplitReview selected={release} items={reviewOrder} statusFor={statusFor}>{detail}</SplitReview> : detail}
      </>}
      {!isOverview && !release && <div className="empty-state unavailable">
        <span className="empty-icon"><Icon name="inbox" /></span>
        <h1 tabIndex={-1}>Release unavailable</h1>
        <p>We couldn’t find a release at this address.</p>
        <a className="button primary-button" href="#/">Back to releases<Icon name="arrow" /></a>
      </div>}
    </main>
    <footer className="app-footer"><button type="button" className="text-button reset" onClick={resetDemo}><Icon name="reset" />Reset demo data</button></footer>
  </div>;
}

function ReleaseDetail({ release, reviewMode, comment, onCommentChange, category, onCategoryChange }: {
  release: Release;
  reviewMode: boolean;
  comment: string;
  onCommentChange: (comment: string) => void;
  category?: FeedbackCategory;
  onCategoryChange: (category: FeedbackCategory | undefined) => void;
}) {
  const reviews = useReviews();
  const resolutions = useFeedbackResolutions();
  const feedback = releaseFeedback(release, reviews, resolutions);
  const counts = feedbackCounts(release, reviews, resolutions);
  const nextReview = selectReviewQueue(releases, (item) => currentStatus(item, reviews), release.id)[0];
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submittedDecision, setSubmittedDecision] = useState<Decision | null>(null);
  const [pendingApproval, setPendingApproval] = useState<{ text: string; category?: FeedbackCategory } | null>(null);
  const commentInput = useRef<HTMLTextAreaElement>(null);
  const approveButton = useRef<HTMLButtonElement>(null);
  const submissionResult = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (submittedDecision) submissionResult.current?.scrollIntoView({ block: 'nearest' });
  }, [submittedDecision, feedback.length]);

  function saveReview(decision: Decision, text: string, selectedCategory?: FeedbackCategory) {
    recordReview(release.id, decision, text, selectedCategory);
    onCommentChange('');
    onCategoryChange(undefined);
    setPendingApproval(null);
    setError('');
    setNotice('');
    setSubmittedDecision(decision);
  }

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (!(button instanceof HTMLButtonElement)) return;

    const decision = button.value as Decision;
    setSubmittedDecision(null);
    const text = comment.trim();
    if (decision === 'Changes requested' && !text) {
      setError('Enter a comment explaining what needs to change.');
      setNotice('');
      commentInput.current?.focus();
      return;
    }

    if (decision === 'Approved' && approvalRequiredCount(counts.required, text, category) > 0) {
      setPendingApproval({ text, category });
      setError('');
      setNotice('');
      return;
    }
    saveReview(decision, text, category);
  }

  return (
    <div className="review-detail">
      <header className="panel page-heading detail-heading">
        <div className="detail-title">
        <p className="release-id">{release.id}</p>
        <h1 tabIndex={-1}>{release.title}</h1>
        <p className="detail-description">{release.description}</p>
        </div>
        <div className="row-badges review-summary" role="group" aria-label="Review summary">
          <StatusBadge status={currentStatus(release, reviews)} />
          <PriorityIndicator priority={release.priority} />
          <FeedbackCount count={counts.unresolved} />
        </div>
      </header>
      <div className="review-workspace">
        <ReleaseInformation release={release} />
        <section className="panel detail-panel review-feedback" aria-label="Feedback and review">
          <div className="feedback-summary">
            <div className="feedback-heading"><h2>Review comments</h2><FeedbackCount count={counts.unresolved} /></div>
            {counts.required > 0 && <p className="required-feedback-count">{counts.required} unresolved required {counts.required === 1 ? 'change' : 'changes'}</p>}
          </div>
          <div className="feedback-history" role="region" aria-label="Review comment history">
            <ol className="comments">
              {feedback.map(({ id, entry, actionable, resolved, required }) => (
                <li key={id} data-resolved={resolved || undefined}>
                  <div className="comment-meta">
                    <span className="comment-author"><Avatar name={entry.author} /><strong>{entry.author}</strong></span>
                    <DateLabel date={entry.date} />
                  </div>
                  {entry.decision && <StatusBadge status={entry.decision} />}
                  {(entry.category || required) && <span className="feedback-category-label">{entry.category ?? 'Required change'}</span>}
                  {entry.text && <p>{entry.text}</p>}
                  {actionable && <div className="feedback-actions">
                    <span className="feedback-state" data-resolved={resolved || undefined}>{resolved ? <><Icon name="check" />Resolved</> : 'Unresolved'}</span>
                    <button type="button" className="text-button" onClick={() => {
                      setFeedbackResolved(release.id, id, !resolved);
                      setNotice(resolved ? 'Feedback reopened.' : 'Feedback resolved.');
                    }}><Icon name={resolved ? 'reset' : 'check'} />{resolved ? 'Reopen' : 'Mark resolved'}<span className="sr-only"> feedback from {entry.author}: {entry.text}</span></button>
                  </div>}
                </li>
              ))}
            </ol>
          </div>
          <section className="review-composer" aria-label="Start review">
            <h2 className="sr-only">Start review</h2>
            <form className="review-form" onSubmit={submitReview}>
              <div className="comment-label-row">
              <label htmlFor="review-comment">Review comment</label>
              <p id="comment-hint">A comment is required when requesting changes.</p>
              </div>
              <textarea
                id="review-comment"
                ref={commentInput}
                rows={2}
                maxLength={1000}
                value={comment}
                onChange={(event) => {
                  onCommentChange(event.target.value);
                  setSubmittedDecision(null);
                  if (event.target.value.trim()) setError('');
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'comment-hint comment-error' : 'comment-hint'}
              />
              <FeedbackCategoryPicker value={category} onChange={(value) => { onCategoryChange(value); setSubmittedDecision(null); }} />
              {error && <p id="comment-error" role="alert">{error}</p>}
              <div className="review-buttons">
                <button ref={approveButton} className="approve" type="submit" value="Approved"><Icon name="check" />Approve</button>
                <button className="changes" type="submit" value="Changes requested"><Icon name="message" />Request changes</button>
              </div>
              <p className="notice" role="status">{notice}</p>
            </form>
            {submittedDecision && <div ref={submissionResult} className="submission-result">
              <div role="status"><strong>{submittedDecision === 'Approved' ? 'Release approved.' : 'Changes requested.'}</strong>
                <p>{nextReview ? `Up next: ${nextReview.title}` : 'No more releases waiting for review.'}</p>
              </div>
              <a className="button secondary-button" href={nextReview ? releaseHref(nextReview.id, reviewMode) : '#/'}>
                {nextReview ? 'Review next' : 'Back to releases'}<Icon name="arrow" />
              </a>
            </div>}
          </section>
        </section>
      </div>
      {pendingApproval && <ApprovalWarning
        returnFocus={approveButton.current}
        count={approvalRequiredCount(counts.required, pendingApproval.text, pendingApproval.category)}
        onCancel={() => setPendingApproval(null)}
        onProceed={() => saveReview('Approved', pendingApproval.text, pendingApproval.category)}
      />}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
