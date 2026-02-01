# PDF资产负债表转JSON转换器使用指南

## 简介
PDF资产负债表转JSON转换器是一个专门用于将PDF格式的资产负债表转换为结构化JSON数据的工具。它基于中国企业会计准则规定的资产负债表标准格式，能够识别和提取资产负债表中的关键财务数据。

## 技能位置
技能文件位于：`skills/pdf-bs-converter/SKILL.md`

## 主要功能
- 解析PDF格式的资产负债表
- 识别标准会计科目（资产、负债、所有者权益）
- 提取财务数据并转换为结构化JSON
- 验证资产负债表平衡性（资产=负债+所有者权益）
- 支持企业会计准则规定的标准格式

## 使用方法

### 1. 安装依赖
```bash
npm install pdfjs-dist
```

### 2. 使用技能
在适当的JavaScript环境中使用以下代码：

```javascript
const { convertPdfBsToJson } = require('./skills/pdf-bs-converter/SKILL');

// 转换PDF资产负债表
const result = await convertPdfBsToJson('path/to/your/balance-sheet.pdf');

// 或指定输出路径
await convertPdfBsToJson('path/to/your/balance-sheet.pdf', 'path/to/output.json');
```

## 输出格式
转换后的JSON包含以下结构：
- header: 包含报表标题、日期和公司名称
- assets: 资产部分（流动资产和非流动资产）
- liabilities: 负债部分（流动负债和非流动负债）
- equity: 所有者权益部分
- 各项合计数据

## 注意事项
1. 确保PDF文件内容清晰，文字可识别
2. 输出数值单位为元，如原表为万元请注意转换
3. 建议对转换结果进行人工验证
4. 不同公司报表格式可能略有差异，可能需要微调正则表达式