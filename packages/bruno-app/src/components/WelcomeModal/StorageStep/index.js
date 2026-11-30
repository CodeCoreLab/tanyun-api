import React from 'react';
import StyledWrapper from './StyledWrapper';

const StorageStep = ({ collectionLocation, onBrowse }) => (
  <StyledWrapper className="step-body">
    <div className="step-label">存储位置</div>
    <div className="step-title">集合文件保存在哪里？</div>
    <div className="step-description">
      探云 API 以纯文件形式把集合保存在本地磁盘，便于使用 Git 进行版本管理。
    </div>

    <div className="location-input-group">
      <div
        className="location-path-display"
        onClick={onBrowse}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onBrowse();
          }
        }}
        role="button"
        tabIndex={0}
      >
        {collectionLocation ? (
          <span className="path-text">{collectionLocation}</span>
        ) : (
          <span className="path-text path-placeholder">点击选择文件夹…</span>
        )}
        <span className="browse-label">浏览</span>
      </div>
    </div>
    <div className="location-hint">
      每个集合和工作区都会在此目录下拥有独立文件夹，之后可随时修改。
    </div>
  </StyledWrapper>
);

export default StorageStep;
