import 'github-markdown-css/github-markdown.css';
import get from 'lodash/get';
import { updateCollectionDocs } from 'providers/ReduxStore/slices/collections';
import { useDispatch } from 'react-redux';
import { saveCollectionSettings } from 'providers/ReduxStore/slices/collections/actions';
import StyledWrapper from './StyledWrapper';
import { IconFileText } from '@tabler/icons';
import Button from 'ui/Button/index';
import { usePersistedState } from 'hooks/usePersistedState';
import { useDocsEditingState } from 'components/Documentation/useDocsEditingState';
import DocsEditor from 'components/Documentation/DocsEditor';

const Docs = ({ collection }) => {
  const dispatch = useDispatch();
  const { isEditing, setEditing, isMarkdownMode, setMarkdownMode } = useDocsEditingState();
  const savedDocs = get(collection, 'root.docs', '');
  const docs = collection.draft?.root ? get(collection, 'draft.root.docs', '') : savedDocs;

  // Scroll tracking (both the rich-text preview/edit view and markdown mode's
  // CodeEditor) lives in DocsEditor itself; this just owns the persisted value.
  const [scroll, setScroll] = usePersistedState({ key: `collection-docs-scroll-${collection.uid}`, default: 0 });
  const [markdownScroll, setMarkdownScroll] = usePersistedState({ key: `collection-docs-markdown-scroll-${collection.uid}`, default: 0 });

  const toggleViewMode = () => {
    setEditing(!isEditing);
  };

  const onEdit = (value) => {
    dispatch(
      updateCollectionDocs({
        collectionUid: collection.uid,
        docs: value
      })
    );
  };

  const handleDiscardChanges = () => {
    dispatch((
      updateCollectionDocs({
        collectionUid: collection.uid,
        docs: savedDocs
      }))
    );
    toggleViewMode();
  };

  const onSave = () => {
    dispatch(saveCollectionSettings(collection.uid));
    toggleViewMode();
  };

  return (
    <StyledWrapper className="h-full w-full relative flex flex-col">
      <div className="flex flex-row w-full justify-between items-center mb-4">
        <div className="text-lg font-medium flex items-center gap-2">
          <IconFileText size={20} strokeWidth={1.5} />
          Documentation
        </div>
        <div className="flex flex-row gap-2 items-center justify-center">
          {isEditing ? (
            <>
              <Button type="button" color="secondary" onClick={handleDiscardChanges}>
                取消
              </Button>
              <Button type="button" onClick={onSave}>
                保存
              </Button>
            </>
          ) : null}
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <DocsEditor
          docs={docs}
          onEdit={onEdit}
          onSave={onSave}
          isEditing={isEditing}
          isMarkdownMode={isMarkdownMode}
          onMarkdownModeChange={setMarkdownMode}
          collection={collection}
          collectionPath={collection.pathname}
          emptyPreviewContent={documentationPlaceholder}
          onRequestEdit={toggleViewMode}
          initialScroll={scroll}
          onScroll={setScroll}
          markdownInitialScroll={markdownScroll}
          onMarkdownScroll={setMarkdownScroll}
        />
      </div>
    </StyledWrapper>
  );
};

export default Docs;

const documentationPlaceholder = `
欢迎使用集合文档！这里是用来记录与维护你的 API 集合说明的地方。

## 概览
用这一节说明集合的整体情况，可以写：
- 这些接口的用途
- 主要功能与能力
- 面向的使用者

## 最佳实践
- 文档与接口变更保持同步
- 附上请求/响应示例
- 记录错误场景与处理方式
- 补充相关链接与参考资料

## Markdown 支持
本文档支持 Markdown 语法，可以使用：
- **粗体**与*斜体*
- \`代码块\`与语法高亮
- 表格与列表
- [链接](https://github.com/CodeCoreLab/tanyun-api#readme)
- 以及更多
`;
