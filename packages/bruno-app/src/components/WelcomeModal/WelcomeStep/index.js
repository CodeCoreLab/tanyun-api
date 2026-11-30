import React from 'react';
import {
  IconFolder as IconFolderTabler,
  IconGitFork,
  IconLock,
  IconRocket
} from '@tabler/icons';
import StyledWrapper from './StyledWrapper';

const highlights = [
  {
    icon: IconFolderTabler,
    title: '纯本地文件',
    desc: '集合以纯文件形式保存在本地磁盘，不做云端同步，不锁定专有格式。'
  },
  {
    icon: IconGitFork,
    title: '对 Git 友好',
    desc: '每个请求都是可读的文件。用你熟悉的工具提交、开分支、代码评审与协作。'
  },
  {
    icon: IconLock,
    title: '注重隐私',
    desc: '无需账号，无需登录。探云 API 完全离线运行，API 密钥不会离开你的机器。'
  },
  {
    icon: IconRocket,
    title: '快速轻量',
    desc: '为流畅响应而构建，没有臃肿的运行时，专注接口探索与测试。'
  }
];

const WelcomeStep = () => (
  <StyledWrapper className="step-body">
    <div className="highlights">
      {highlights.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.title} className="highlight-item">
            <div className="highlight-icon">
              <Icon size={18} stroke={1.5} />
            </div>
            <div>
              <div className="highlight-title">{item.title}</div>
              <div className="highlight-desc">{item.desc}</div>
            </div>
          </div>
        );
      })}
    </div>
  </StyledWrapper>
);

export default WelcomeStep;
