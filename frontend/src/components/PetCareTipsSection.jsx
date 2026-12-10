import { Fragment, useEffect, useRef, useState } from 'react';
import { PET_CARE_TIPS } from '../data/petCareTips';

function getGroupTone(subtitle = '') {
  const lower = subtitle.toLowerCase();
  if (lower.includes('dangerous') || lower.includes('emergency') || lower.includes('defensive')) {
    return 'is-danger';
  }
  if (lower.includes('scared') || lower.includes('nervous')) {
    return 'is-caution';
  }
  return 'is-calm';
}

function renderFormattedTipItem(text) {
  const colonIndex = text.indexOf(':');
  if (colonIndex > 0 && colonIndex < 36) {
    const label = text.slice(0, colonIndex + 1);
    const rest = text.slice(colonIndex + 1);
    return (
      <>
        <strong className="pet-tip-item-label">{label}</strong>
        {rest}
      </>
    );
  }
  return text;
}

function getColumnCount() {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth <= 640) return 1;
  if (window.innerWidth <= 1024) return 2;
  return 3;
}

const PetCareTipsSection = () => {
  const [expandedTipId, setExpandedTipId] = useState(null);
  const [activeSubTab, setActiveSubTab] = useState('all');
  const [cols, setCols] = useState(getColumnCount);
  const detailPanelRef = useRef(null);

  useEffect(() => {
    const onResize = () => setCols(getColumnCount());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const activeIndex = PET_CARE_TIPS.findIndex((tip) => tip.id === expandedTipId);
  const activeTip = activeIndex >= 0 ? PET_CARE_TIPS[activeIndex] : null;
  const insertAfterIndex =
    activeIndex >= 0
      ? Math.min(PET_CARE_TIPS.length - 1, Math.floor(activeIndex / cols) * cols + cols - 1)
      : -1;

  const handleToggleTip = (tipId) => {
    const isCollapsing = expandedTipId === tipId;
    setExpandedTipId(isCollapsing ? null : tipId);
    setActiveSubTab('all');

    if (!isCollapsing) {
      window.requestAnimationFrame(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  };

  const visibleGroups =
    activeTip && activeSubTab !== 'all'
      ? activeTip.groups.filter((g) => g.subtitle === activeSubTab)
      : activeTip?.groups || [];

  return (
    <section className="pet-tips-section" id="pet-care-tips" aria-labelledby="pet-tips-heading">
      <div className="pet-tips-container">
        <div className="pet-tips-header">
          <span className="pet-tips-kicker">Pet Care Tips</span>
          <h2 id="pet-tips-heading">Little Tips for Happy Paws</h2>
          <p>
            Every pet deserves a healthy, happy, and comfortable life. Discover practical advice and
            helpful information to give your furry companions the love and care they deserve.
          </p>
        </div>

        <div className="pet-tips-grid">
          {PET_CARE_TIPS.map((tip, index) => {
            const isExpanded = expandedTipId === tip.id;

            return (
              <Fragment key={tip.id}>
                <article className={`pet-tip-card ${isExpanded ? 'is-active' : ''}`}>
                  <div className="pet-tip-media">
                    <img src={tip.image} alt={tip.imageAlt} />
                  </div>

                  <div className="pet-tip-body">
                    <div className="pet-tip-meta">
                      <span className="pet-tip-step">Guide 0{tip.number}</span>
                      <span className="pet-tip-count">{tip.groups.length} Topics</span>
                    </div>

                    <h3>{tip.number}. {tip.title}</h3>
                    <p className="pet-tip-intro">{tip.intro}</p>

                    <button
                      type="button"
                      className={isExpanded ? 'btn-outline pet-tip-btn' : 'btn-mint pet-tip-btn'}
                      aria-expanded={isExpanded}
                      aria-controls="pet-tip-expanded-panel"
                      onClick={() => handleToggleTip(tip.id)}
                    >
                      {isExpanded ? 'Show Less' : 'View Tips'}
                    </button>
                  </div>
                </article>

                {activeTip && index === insertAfterIndex && (
                  <div
                    ref={detailPanelRef}
                    id="pet-tip-expanded-panel"
                    className="pet-tip-detail-panel"
                    role="region"
                    aria-label={`${activeTip.title} detailed tips`}
                  >
                    <div className="pet-tip-detail-header">
                      <div className="pet-tip-detail-title">
                        <span className="pet-tip-step">Guide 0{activeTip.number}</span>
                        <h3>{activeTip.number}. {activeTip.title}</h3>
                        <p>{activeTip.intro}</p>
                      </div>

                      <button
                        type="button"
                        className="btn-outline pet-tip-collapse-btn"
                        onClick={() => setExpandedTipId(null)}
                      >
                        Show Less
                      </button>
                    </div>

                    {activeTip.groups.length > 1 && (
                      <div className="pet-tip-subtabs" role="tablist" aria-label="Filter tip topics">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeSubTab === 'all'}
                          className={`pet-tip-subtab ${activeSubTab === 'all' ? 'active' : ''}`}
                          onClick={() => setActiveSubTab('all')}
                        >
                          All Topics
                        </button>
                        {activeTip.groups.map((group) => (
                          <button
                            key={group.subtitle}
                            type="button"
                            role="tab"
                            aria-selected={activeSubTab === group.subtitle}
                            className={`pet-tip-subtab ${activeSubTab === group.subtitle ? 'active' : ''}`}
                            onClick={() => setActiveSubTab(group.subtitle)}
                          >
                            {group.subtitle.replace('Understanding Body Language — ', '')}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="pet-tip-groups-grid">
                      {visibleGroups.map((group) => {
                        const tone = getGroupTone(group.subtitle);
                        return (
                          <div key={group.subtitle} className={`pet-tip-group-card ${tone}`}>
                            <div className="pet-tip-group-header">
                              <h4>{group.subtitle}</h4>
                              <span className="pet-tip-group-badge">{group.items.length} tips</span>
                            </div>
                            {group.lead && <p className="pet-tip-group-lead">{group.lead}</p>}
                            <ul className="pet-tip-list">
                              {group.items.map((item) => (
                                <li key={item}>{renderFormattedTipItem(item)}</li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>

                    {activeTip.closingNote && (
                      <div className="pet-tip-note" role="note">
                        <span className="pet-tip-note-label">Veterinary Note</span>
                        <p>{activeTip.closingNote}</p>
                      </div>
                    )}

                    <div className="pet-tip-detail-footer">
                      <button
                        type="button"
                        className="btn-outline pet-tip-collapse-btn"
                        onClick={() => setExpandedTipId(null)}
                      >
                        Show Less
                      </button>
                    </div>
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PetCareTipsSection;
