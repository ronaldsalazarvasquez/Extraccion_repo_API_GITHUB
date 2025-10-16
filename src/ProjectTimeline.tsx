import React from 'react';
import { CommitData } from './App';

interface TimelineProps {
  commits: CommitData[];
}

const getEmojiForCommit = (message: string): string => {
  const lowerCaseMessage = message.toLowerCase();
  if (lowerCaseMessage.startsWith('feat') || lowerCaseMessage.includes('feature') || lowerCaseMessage.includes('add')) return '✨';
  if (lowerCaseMessage.startsWith('fix') || lowerCaseMessage.includes('bug') || lowerCaseMessage.includes('hotfix')) return '🐛';
  if (lowerCaseMessage.startsWith('refactor') || lowerCaseMessage.startsWith('perf') || lowerCaseMessage.includes('improve')) return '🚀';
  if (lowerCaseMessage.startsWith('docs') || lowerCaseMessage.includes('readme')) return '📚';
  if (lowerCaseMessage.startsWith('style') || lowerCaseMessage.includes('ui') || lowerCaseMessage.includes('css')) return '🎨';
  if (lowerCaseMessage.startsWith('test') || lowerCaseMessage.includes('ci')) return '🧪';
  if (lowerCaseMessage.startsWith('chore') || lowerCaseMessage.includes('build') || lowerCaseMessage.includes('deps')) return '🔧';
  return '📝'; // Emoji por defecto
};

export const ProjectTimeline: React.FC<TimelineProps> = ({ commits }) => {
  return (
    <div className="timeline-container-vertical">
      {commits.length === 0 ? (
        <p className="no-commits-message">No se encontraron commits que coincidan con los filtros.</p>
      ) : (
        commits.map((commit) => (
          <div key={commit.sha} className="timeline-item">
            <div className="timeline-item-content">
              <span className="timeline-icon">{getEmojiForCommit(commit.message)}</span>
              <span className="timeline-tag">
                {new Date(commit.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              <p className="timeline-message">{commit.message.split('\n')[0]}</p>
              <span className="timeline-author">
                por {commit.author}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
};