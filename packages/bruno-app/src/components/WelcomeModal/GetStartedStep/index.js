import React from 'react';
import { IconPlus, IconDownload, IconFileImport, IconSend } from '@tabler/icons';
import StyledWrapper from './StyledWrapper';

const GetStartedStep = ({ onCreateCollection, onImportCollection, onOpenCollection, onStartRequest }) => (
  <StyledWrapper className="step-body">
    <div className="step-label">你的第一个集合</div>
    <div className="step-title">一切就绪，接下来做什么？</div>
    <div className="step-description">
      新建一个集合开始编写请求，或导入你已有的集合。
    </div>

    <div className="primary-actions">
      <button className="primary-action-card" onClick={onCreateCollection}>
        <div className="card-icon">
          <IconPlus size={20} stroke={1.5} />
        </div>
        <div className="card-title">新建集合</div>
        <div className="card-desc">从零开始创建一个新的接口集合</div>
      </button>

      <button className="primary-action-card" onClick={onImportCollection}>
        <div className="card-icon">
          <IconDownload size={20} stroke={1.5} />
        </div>
        <div className="card-title">导入集合</div>
        <div className="card-desc">支持 Postman、OpenAPI/Swagger 或 Insomnia</div>
      </button>
    </div>

    <div className="secondary-actions">
      <button className="secondary-action" onClick={onOpenCollection}>
        <span className="secondary-icon">
          <IconFileImport size={16} stroke={1.5} />
        </span>
        <div>
          <div className="secondary-label">打开已有集合</div>
          <div className="secondary-desc">从本地磁盘打开一个探云 API 集合</div>
        </div>
      </button>
      <button className="secondary-action" onClick={onStartRequest}>
        <span className="secondary-icon">
          <IconSend size={16} stroke={1.5} />
        </span>
        <div>
          <div className="secondary-label">直接发一个请求</div>
          <div className="secondary-desc">新建一个 HTTP 请求立即开始</div>
        </div>
      </button>
    </div>
  </StyledWrapper>
);

export default GetStartedStep;
