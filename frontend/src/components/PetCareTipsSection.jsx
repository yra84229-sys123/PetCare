import { useState } from 'react';
import { PET_CARE_TIPS } from '../data/petCareTips';

function getGroupTone(subtitle) {
  const lower = subtitle.toLowerCase();
  if (lower.includes('dangerous') || lower.includes('emergency') || lower.includes('defensive')) {
    return 'is-danger';
  }
  if (lower.includes('scared') || lower.includes('nervous')) {
    return 'is-caution';
  }
  return 'is-default';
}

function renderTipItem(text) {
  const colonIdx = text.indexOf(':');
  if (colonIdx > 0 && colonIdx < 28) {
    const label = text.slice(0, colonIdx + 1);
    const rest = text.slice(colonIdx + 1);
    return (
      <>
        <strong className="pet-tip-item-lead">{label}</strong>
        <span>{rest}</span>
      </>
    );
  }
  return text;
}

const PetCareTipsSection = () => {
  const [expandedTipId, setExpandedTipId] = useState(null);

  const handleToggleTip = (tipId) => {
    setExpandedTipId((prev) => (prev === tipId ? null : tipId));
  };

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

        <div className={`pet-tips-grid ${expandedTipId ? 'has-expanded' : ''}`}>
          {PET_CARE_TIPS.map((tip) => {
            const isExpanded = expandedTipId === tip.id;
            return (
              <article
                key={tip.id}
                className={`pet-tip-card ${isExpanded ? 'is-active' : ''}`}
              >
                <div className="pet-tip-media">
                  <img src={tip.image} alt={tip.imageAlt} />
                </div>

                <div className="pet-tip-body">
                  <div className="pet-tip-card-top">
                    <span className={`pet-tip-step-pill ${tip.badgeClass}`}>
                      Tip 0{tip.number}
                    </span>
                    <h3>{tip.title}</h3>
                    <p className="pet-tip-intro">{tip.intro}</p>
                  </div>

                  {isExpanded && (
                    <div
                      id={`pet-tip-details-${tip.id}`}
                      className="pet-tip-inline-details"
                      role="region"
                      aria-label={`${tip.title} detailed tips`}
                    >
                      <div className="pet-tip-details-bar">
                        <span>Care Guide</span>
                        <span>{tip.groups.length} sections</span>
                      </div>

                      {tip.groups.map((group) => (
                        <div
                          key={group.subtitle}
                          className={`pet-tip-group-card ${getGroupTone(group.subtitle)}`}
                        >
                          <h4>{group.subtitle}</h4>
                          {group.lead && <p className="pet-tip-group-lead">{group.lead}</p>}
                          <ul className="pet-tip-list">
                            {group.items.map((item) => (
                              <li key={item}>{renderTipItem(item)}</li>
                            ))}
                          </ul>
                        </div>
                      ))}

                      {tip.closingNote && (
                        <div className="pet-tip-note" role="note">
                          <strong>Important:</strong> {tip.closingNote}
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    className={isExpanded ? 'btn-outline pet-tip-btn' : 'btn-mint pet-tip-btn'}
                    aria-expanded={isExpanded}
                    aria-controls={`pet-tip-details-${tip.id}`}
                    onClick={() => handleToggleTip(tip.id)}
                  >
                    {isExpanded ? 'Show Less' : 'View Tips'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PetCareTipsSection;
