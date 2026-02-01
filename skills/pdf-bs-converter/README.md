# PDF资产负债表转JSON转换器使用说明

## 概述
PDF资产负债表转JSON转换器是一个专门用于将PDF格式的资产负债表转换为结构化JSON数据的工具。它基于中国企业会计准则规定的资产负债表标准格式，能够识别和提取资产负债表中的关键财务数据。

## 安装和准备

### 依赖安装
在使用此技能前，请确保安装必要的依赖：

```bash
npm install pdfjs-dist
```

### 文件准备
- 准备好需要转换的PDF格式资产负债表文件
- 确保PDF文件内容清晰，文字可识别

## 使用方法

### 方法一：直接调用转换函数（适用于文字型PDF）
```javascript
const { convertPdfBsToJson } = require('./skills/pdf-bs-converter/SKILL');

// 转换PDF并获取JSON结果
const result = await convertPdfBsToJson('/path/to/your/balance-sheet.pdf');
console.log(result);
```

### 方法二：指定输出路径
```javascript
// 转换并保存到指定JSON文件
await convertPdfBsToJson(
  '/path/to/your/balance-sheet.pdf',
  '/path/to/output/balance-sheet.json'
);
```

### 方法三：处理图片型PDF（使用OCR）
```javascript
// 对于扫描件或图片型PDF，启用OCR功能
const result = await convertPdfBsToJson(
  '/path/to/image-based-balance-sheet.pdf',
  null,  // 输出路径
  true   // 启用OCR
);
console.log(result);
```

## 输出JSON结构说明

转换后的JSON遵循以下结构：

```json
{
  "header": {
    "title": "资产负债表",
    "date": "2025-12-31",
    "company": "示例公司名称"
  },
  "assets": {
    "currentAssets": {
      "monetaryFunds": 0,
      "tradingFinancialAssets": 0,
      "notesReceivable": 0,
      "accountsReceivable": 0,
      "advancesToSuppliers": 0,
      "otherReceivables": 0,
      "inventory": 0,
      "currentAssetsDueWithinOneYear": 0,
      "otherCurrentAssets": 0,
      "totalCurrentAssets": 0
    },
    "nonCurrentAssets": {
      "financialAssetsAvailableForSale": 0,
      "heldToMaturityInvestments": 0,
      "longTermReceivables": 0,
      "longTermEquityInvestments": 0,
      "investmentProperty": 0,
      "fixedAssets": 0,
      "constructionInProgress": 0,
      "engineeringMaterials": 0,
      "fixedAssetsCleanup": 0,
      "productiveBiologicalAssets": 0,
      "oilAndGasAssets": 0,
      "intangibleAssets": 0,
      "developmentExpenditure": 0,
      "goodwill": 0,
      "longTermDeferredExpenses": 0,
      "deferredTaxAssets": 0,
      "otherNonCurrentAssets": 0,
      "totalNonCurrentAssets": 0
    },
    "totalAssets": 0
  },
  "liabilities": {
    "currentLiabilities": {
      "shortTermLoans": 0,
      "tradingFinancialLiabilities": 0,
      "notesPayable": 0,
      "accountsPayable": 0,
      "advancesFromCustomers": 0,
      "payrollPayable": 0,
      "taxesPayable": 0,
      "interestPayable": 0,
      "dividendsPayable": 0,
      "otherPayables": 0,
      "nonCurrentLiabilitiesDueWithinOneYear": 0,
      "otherCurrentLiabilities": 0,
      "totalCurrentLiabilities": 0
    },
    "nonCurrentLiabilities": {
      "longTermLoans": 0,
      "bondsPayable": 0,
      "longTermPayables": 0,
      "specialPayables": 0,
      "estimatedLiabilities": 0,
      "deferredTaxLiabilities": 0,
      "otherNonCurrentLiabilities": 0,
      "totalNonCurrentLiabilities": 0
    },
    "totalLiabilities": 0
  },
  "equity": {
    "paidInCapital": 0,
    "capitalReserve": 0,
    "surplusReserve": 0,
    "undistributedProfits": 0,
    "totalEquity": 0
  },
  "totalLiabilitiesAndEquity": 0
}
```

## 支持的资产负债表项目

### 资产部分
- **流动资产**：货币资金、交易性金融资产、应收票据、应收账款、预付款项、其他应收款、存货等
- **非流动资产**：可供出售金融资产、持有至到期投资、长期股权投资、固定资产、无形资产等

### 负债部分
- **流动负债**：短期借款、应付票据、应付账款、预收款项、应付职工薪酬、应交税费等
- **非流动负债**：长期借款、应付债券、长期应付款、预计负债等

### 所有者权益部分
- 实收资本、资本公积、盈余公积、未分配利润等

## 注意事项

1. **PDF质量**：确保PDF文件内容清晰，文字可识别。扫描版PDF可能需要OCR处理
2. **格式兼容性**：虽然技能设计为支持标准格式，但不同公司报表格式可能略有差异
3. **数值单位**：输出数值单位为元，如原表为万元请注意转换
4. **验证数据**：建议对转换结果进行人工验证，特别是关键财务数据
5. **错误处理**：如遇到解析错误，请检查PDF文件格式和内容完整性

## 常见问题及解决方案

### Q: 为什么某些数据项没有被提取？
A: 可能是因为：
- PDF中的文本格式与预设的正则表达式不匹配
- 表格结构过于复杂
- 文本识别不准确

### Q: 如何处理表格结构复杂的PDF？
A: 可以尝试：
- 预处理PDF文件，简化格式
- 调整正则表达式以匹配特定格式
- 使用专业的PDF表格提取工具预处理

### Q: 转换结果是否准确？
A: 该技能基于标准的资产负债表格式设计，但在使用时仍需：
- 验证关键数据的准确性
- 检查资产负债表平衡性（资产=负债+所有者权益）
- 根据实际情况调整输出结果

## 维护和更新

如需更新正则表达式以适应特定格式的资产负债表，可在`parseBalanceSheet`函数中的patterns对象中进行修改。

## 版本信息
- 当前版本：1.0
- 更新日期：2026年2月1日
- 适用标准：中国企业会计准则