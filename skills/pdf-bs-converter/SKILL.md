# PDF资产负债表转JSON转换器

## 描述
这是一个用于将PDF格式的资产负债表转换为JSON格式的技能。该技能使用企业会计准则规定的资产负债表标准格式，能够识别并提取资产负债表中的关键财务数据，并将其转换为结构化的JSON格式。

## 功能
- 解析PDF格式的资产负债表
- 识别资产负债表的标准字段（资产、负债、所有者权益）
- 提取具体的财务数据
- 将数据转换为结构化的JSON格式
- 验证数据的完整性（资产=负债+所有者权益）

## 输入
- `pdf_path`: PDF文件路径
- `output_path`: 输出JSON文件路径（可选，默认为同目录下的同名JSON文件）

## 输出
- 结构化的JSON对象，包含资产负债表的所有数据

## 实现

```javascript
const fs = require('fs');
const pdfjsLib = require('pdfjs-dist');
const { read } = require('../utils/file-utils');

/**
 * 将PDF资产负债表转换为JSON格式
 * @param {string} pdfPath - PDF文件路径
 * @param {string} outputPath - 输出JSON文件路径
 * @param {boolean} useOcr - 是否对图片型PDF使用OCR识别
 * @returns {object} 资产负债表JSON对象
 */
async function convertPdfBsToJson(pdfPath, outputPath = null, useOcr = false) {
  try {
    // 读取PDF文件
    const data = new Uint8Array(fs.readFileSync(pdfPath));
    
    // 加载PDF
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    
    // 判断是否需要OCR处理
    if (useOcr) {
      // 对于图片型PDF，需要先提取图像并进行OCR识别
      return await convertImagePdfToJSON(pdf, pdfPath, outputPath);
    } else {
      // 提取所有页面的文本
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
      }
      
      // 如果提取的文本太少，可能是图片型PDF，提示使用OCR
      if (fullText.trim().length < 100) {
        console.warn('检测到可能是图片型PDF，建议启用OCR功能');
      }
      
      // 解析资产负债表数据
      const bsData = parseBalanceSheet(fullText);
      
      // 如果提供了输出路径，则写入文件
      if (outputPath) {
        fs.writeFileSync(outputPath, JSON.stringify(bsData, null, 2));
      }
      
      return bsData;
    }
  } catch (error) {
    console.error(`转换PDF资产负债表时出错: ${error.message}`);
    throw error;
  }
}

/**
 * 处理图片型PDF，使用OCR进行文字识别
 * @param {object} pdf - PDF对象
 * @param {string} pdfPath - PDF文件路径
 * @param {string} outputPath - 输出JSON文件路径
 * @returns {object} 资产负债表JSON对象
 */
async function convertImagePdfToJSON(pdf, pdfPath, outputPath) {
  // 这里需要调用OCR服务或工具来识别图片中的文字
  // 以下为伪代码，实际使用时需要替换为真实的OCR实现
  
  let fullText = '';
  
  // 循环处理每一页
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    
    // 渲染页面为图像（需要额外的Canvas支持）
    const viewport = page.getViewport({ scale: 1.5 }); // 放大以提高OCR准确性
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;
    
    const renderContext = {
      canvasContext: context,
      viewport: viewport
    };
    
    await page.render(renderContext).promise;
    
    // 在实际应用中，这里需要调用OCR库（如Tesseract.js或其他OCR服务）
    // 将canvas内容发送给OCR引擎进行文字识别
    // 由于在Node.js环境中，我们需要使用支持服务器端的OCR解决方案
    
    // 伪代码：调用OCR识别
    // const ocrResult = await performOCR(canvas);
    // fullText += ocrResult + '\n';
    
    // 作为替代方案，可以使用外部OCR服务或命令行工具
    // 例如使用tesseract.js-node或其他解决方案
    
    // 为了使代码在Node.js环境下可用，我们可以集成一个服务器端OCR库
    // 如tesseract.js-node或其他解决方案
    
    // 解析资产负债表数据
    const bsData = parseBalanceSheet(fullText);
    
    // 如果提供了输出路径，则写入文件
    if (outputPath) {
      fs.writeFileSync(outputPath, JSON.stringify(bsData, null, 2));
    }
    
    return bsData;
}

/**
 * 从文本中解析资产负债表数据
 * @param {string} text - PDF提取的文本
 * @returns {object} 解析后的资产负债表数据
 */
function parseBalanceSheet(text) {
  // 预处理文本，移除多余空格
  const cleanText = text.replace(/\s+/g, ' ').replace(/,/g, '');
  
  // 定义资产负债表标准字段的正则表达式
  const patterns = {
    // 资产部分
    '货币资金': /货币资金[^\d]*(\d+(?:\.\d+)?)/i,
    '交易性金融资产': /交易性金融资产[^\d]*(\d+(?:\.\d+)?)/i,
    '应收票据': /应收票据[^\d]*(\d+(?:\.\d+)?)/i,
    '应收账款': /应收账款[^\d]*(\d+(?:\.\d+)?)/i,
    '预付款项': /预付款项[^\d]*(\d+(?:\.\d+)?)/i,
    '其他应收款': /其他应收款[^\d]*(\d+(?:\.\d+)?)/i,
    '存货': /存货[^\d]*(\d+(?:\.\d+)?)/i,
    '一年内到期的非流动资产': /一年内到期的非流动资产[^\d]*(\d+(?:\.\d+)?)/i,
    '其他流动资产': /其他流动资产[^\d]*(\d+(?:\.\d+)?)/i,
    '流动资产合计': /流动资产合计[^\d]*(\d+(?:\.\d+)?)/i,
    
    '可供出售金融资产': /可供出售金融资产[^\d]*(\d+(?:\.\d+)?)/i,
    '持有至到期投资': /持有至到期投资[^\d]*(\d+(?:\.\d+)?)/i,
    '长期应收款': /长期应收款[^\d]*(\d+(?:\.\d+)?)/i,
    '长期股权投资': /长期股权投资[^\d]*(\d+(?:\.\d+)?)/i,
    '投资性房地产': /投资性房地产[^\d]*(\d+(?:\.\d+)?)/i,
    '固定资产': /固定资产[^\d]*(\d+(?:\.\d+)?)/i,
    '在建工程': /在建工程[^\d]*(\d+(?:\.\d+)?)/i,
    '工程物资': /工程物资[^\d]*(\d+(?:\.\d+)?)/i,
    '固定资产清理': /固定资产清理[^\d]*(\d+(?:\.\d+)?)/i,
    '生产性生物资产': /生产性生物资产[^\d]*(\d+(?:\.\d+)?)/i,
    '油气资产': /油气资产[^\d]*(\d+(?:\.\d+)?)/i,
    '无形资产': /无形资产[^\d]*(\d+(?:\.\d+)?)/i,
    '开发支出': /开发支出[^\d]*(\d+(?:\.\d+)?)/i,
    '商誉': /商誉[^\d]*(\d+(?:\.\d+)?)/i,
    '长期待摊费用': /长期待摊费用[^\d]*(\d+(?:\.\d+)?)/i,
    '递延所得税资产': /递延所得税资产[^\d]*(\d+(?:\.\d+)?)/i,
    '其他非流动资产': /其他非流动资产[^\d]*(\d+(?:\.\d+)?)/i,
    '非流动资产合计': /非流动资产合计[^\d]*(\d+(?:\.\d+)?)/i,
    
    // 负债部分
    '短期借款': /短期借款[^\d]*(\d+(?:\.\d+)?)/i,
    '交易性金融负债': /交易性金融负债[^\d]*(\d+(?:\.\d+)?)/i,
    '应付票据': /应付票据[^\d]*(\d+(?:\.\d+)?)/i,
    '应付账款': /应付账款[^\d]*(\d+(?:\.\d+)?)/i,
    '预收款项': /预收款项[^\d]*(\d+(?:\.\d+)?)/i,
    '应付职工薪酬': /应付职工薪酬[^\d]*(\d+(?:\.\d+)?)/i,
    '应交税费': /应交税费[^\d]*(\d+(?:\.\d+)?)/i,
    '应付利息': /应付利息[^\d]*(\d+(?:\.\d+)?)/i,
    '应付股利': /应付股利[^\d]*(\d+(?:\.\d+)?)/i,
    '其他应付款': /其他应付款[^\d]*(\d+(?:\.\d+)?)/i,
    '一年内到期的非流动负债': /一年内到期的非流动负债[^\d]*(\d+(?:\.\d+)?)/i,
    '其他流动负债': /其他流动负债[^\d]*(\d+(?:\.\d+)?)/i,
    '流动负债合计': /流动负债合计[^\d]*(\d+(?:\.\d+)?)/i,
    
    '长期借款': /长期借款[^\d]*(\d+(?:\.\d+)?)/i,
    '应付债券': /应付债券[^\d]*(\d+(?:\.\d+)?)/i,
    '长期应付款': /长期应付款[^\d]*(\d+(?:\.\d+)?)/i,
    '专项应付款': /专项应付款[^\d]*(\d+(?:\.\d+)?)/i,
    '预计负债': /预计负债[^\d]*(\d+(?:\.\d+)?)/i,
    '递延所得税负债': /递延所得税负债[^\d]*(\d+(?:\.\d+)?)/i,
    '其他非流动负债': /其他非流动负债[^\d]*(\d+(?:\.\d+)?)/i,
    '非流动负债合计': /非流动负债合计[^\d]*(\d+(?:\.\d+)?)/i,
    
    // 所有者权益部分
    '实收资本': /实收资本(?:\([^)]*\))?[^(\d]*(\d+(?:\.\d+)?)/i,
    '资本公积': /资本公积[^\d]*(\d+(?:\.\d+)?)/i,
    '盈余公积': /盈余公积[^\d]*(\d+(?:\.\d+)?)/i,
    '未分配利润': /未分配利润[^\d]*(\d+(?:\.\d+)?)/i,
    '所有者权益合计': /所有者权益(?:或股东权益)?合计[^\d]*(\d+(?:\.\d+)?)/i,
    
    // 总计
    '资产总计': /资产总计[^\d]*(\d+(?:\.\d+)?)/i,
    '负债和所有者权益总计': /负债和(?:或)?所有者权益(?:或股东权益)?总计[^\d]*(\d+(?:\.\d+)?)/i
  };
  
  // 初始化资产负债表数据结构
  const bsData = {
    header: {
      title: "资产负债表",
      date: extractDate(cleanText),
      company: extractCompany(cleanText)
    },
    assets: {
      currentAssets: {
        monetaryFunds: 0,
        tradingFinancialAssets: 0,
        notesReceivable: 0,
        accountsReceivable: 0,
        advancesToSuppliers: 0,
        otherReceivables: 0,
        inventory: 0,
        currentAssetsDueWithinOneYear: 0,
        otherCurrentAssets: 0,
        totalCurrentAssets: 0
      },
      nonCurrentAssets: {
        financialAssetsAvailableForSale: 0,
        heldToMaturityInvestments: 0,
        longTermReceivables: 0,
        longTermEquityInvestments: 0,
        investmentProperty: 0,
        fixedAssets: 0,
        constructionInProgress: 0,
        engineeringMaterials: 0,
        fixedAssetsCleanup: 0,
        productiveBiologicalAssets: 0,
        oilAndGasAssets: 0,
        intangibleAssets: 0,
        developmentExpenditure: 0,
        goodwill: 0,
        longTermDeferredExpenses: 0,
        deferredTaxAssets: 0,
        otherNonCurrentAssets: 0,
        totalNonCurrentAssets: 0
      },
      totalAssets: 0
    },
    liabilities: {
      currentLiabilities: {
        shortTermLoans: 0,
        tradingFinancialLiabilities: 0,
        notesPayable: 0,
        accountsPayable: 0,
        advancesFromCustomers: 0,
        payrollPayable: 0,
        taxesPayable: 0,
        interestPayable: 0,
        dividendsPayable: 0,
        otherPayables: 0,
        nonCurrentLiabilitiesDueWithinOneYear: 0,
        otherCurrentLiabilities: 0,
        totalCurrentLiabilities: 0
      },
      nonCurrentLiabilities: {
        longTermLoans: 0,
        bondsPayable: 0,
        longTermPayables: 0,
        specialPayables: 0,
        estimatedLiabilities: 0,
        deferredTaxLiabilities: 0,
        otherNonCurrentLiabilities: 0,
        totalNonCurrentLiabilities: 0
      },
      totalLiabilities: 0
    },
    equity: {
      paidInCapital: 0,
      capitalReserve: 0,
      surplusReserve: 0,
      undistributedProfits: 0,
      totalEquity: 0
    },
    totalLiabilitiesAndEquity: 0
  };
  
  // 匹配并提取数据
  for (const [field, pattern] of Object.entries(patterns)) {
    const match = cleanText.match(pattern);
    if (match) {
      const value = parseFloat(match[1]);
      if (!isNaN(value)) {
        setNestedValue(bsData, field, value);
      }
    }
  }
  
  // 计算总计
  calculateTotals(bsData);
  
  // 验证数据完整性
  validateBalanceSheet(bsData);
  
  return bsData;
}

/**
 * 提取日期
 * @param {string} text - 文本内容
 * @returns {string} 日期
 */
function extractDate(text) {
  const datePattern = /(\d{4})[年\-](\d{1,2})[月\-](\d{1,2})[日]?/;
  const match = text.match(datePattern);
  if (match) {
    return `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`;
  }
  
  // 尝试其他日期格式
  const altDatePattern = /(\d{4}).*?年度|(\d{4}).*?期末/;
  const altMatch = text.match(altDatePattern);
  if (altMatch) {
    return altMatch[1] || altMatch[2];
  }
  
  return 'unknown';
}

/**
 * 提取公司名称
 * @param {string} text - 文本内容
 * @returns {string} 公司名称
 */
function extractCompany(text) {
  // 寻找公司名称的模式
  const companyPatterns = [
    /编制单位[:：\s]*([^\n\r]+)/,
    /公司[:：\s]*([^\n\r]+)/,
    /企业[:：\s]*([^\n\r]+)/
  ];
  
  for (const pattern of companyPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  
  return 'unknown';
}

/**
 * 设置嵌套对象的值
 * @param {object} obj - 目标对象
 * @param {string} field - 字段名
 * @param {number} value - 值
 */
function setNestedValue(obj, field, value) {
  // 根据字段名映射到对应的嵌套属性
  const fieldMap = {
    '货币资金': ['assets', 'currentAssets', 'monetaryFunds'],
    '交易性金融资产': ['assets', 'currentAssets', 'tradingFinancialAssets'],
    '应收票据': ['assets', 'currentAssets', 'notesReceivable'],
    '应收账款': ['assets', 'currentAssets', 'accountsReceivable'],
    '预付款项': ['assets', 'currentAssets', 'advancesToSuppliers'],
    '其他应收款': ['assets', 'currentAssets', 'otherReceivables'],
    '存货': ['assets', 'currentAssets', 'inventory'],
    '一年内到期的非流动资产': ['assets', 'currentAssets', 'currentAssetsDueWithinOneYear'],
    '其他流动资产': ['assets', 'currentAssets', 'otherCurrentAssets'],
    '流动资产合计': ['assets', 'currentAssets', 'totalCurrentAssets'],
    
    '可供出售金融资产': ['assets', 'nonCurrentAssets', 'financialAssetsAvailableForSale'],
    '持有至到期投资': ['assets', 'nonCurrentAssets', 'heldToMaturityInvestments'],
    '长期应收款': ['assets', 'nonCurrentAssets', 'longTermReceivables'],
    '长期股权投资': ['assets', 'nonCurrentAssets', 'longTermEquityInvestments'],
    '投资性房地产': ['assets', 'nonCurrentAssets', 'investmentProperty'],
    '固定资产': ['assets', 'nonCurrentAssets', 'fixedAssets'],
    '在建工程': ['assets', 'nonCurrentAssets', 'constructionInProgress'],
    '工程物资': ['assets', 'nonCurrentAssets', 'engineeringMaterials'],
    '固定资产清理': ['assets', 'nonCurrentAssets', 'fixedAssetsCleanup'],
    '生产性生物资产': ['assets', 'nonCurrentAssets', 'productiveBiologicalAssets'],
    '油气资产': ['assets', 'nonCurrentAssets', 'oilAndGasAssets'],
    '无形资产': ['assets', 'nonCurrentAssets', 'intangibleAssets'],
    '开发支出': ['assets', 'nonCurrentAssets', 'developmentExpenditure'],
    '商誉': ['assets', 'nonCurrentAssets', 'goodwill'],
    '长期待摊费用': ['assets', 'nonCurrentAssets', 'longTermDeferredExpenses'],
    '递延所得税资产': ['assets', 'nonCurrentAssets', 'deferredTaxAssets'],
    '其他非流动资产': ['assets', 'nonCurrentAssets', 'otherNonCurrentAssets'],
    '非流动资产合计': ['assets', 'nonCurrentAssets', 'totalNonCurrentAssets'],
    
    '短期借款': ['liabilities', 'currentLiabilities', 'shortTermLoans'],
    '交易性金融负债': ['liabilities', 'currentLiabilities', 'tradingFinancialLiabilities'],
    '应付票据': ['liabilities', 'currentLiabilities', 'notesPayable'],
    '应付账款': ['liabilities', 'currentLiabilities', 'accountsPayable'],
    '预收款项': ['liabilities', 'currentLiabilities', 'advancesFromCustomers'],
    '应付职工薪酬': ['liabilities', 'currentLiabilities', 'payrollPayable'],
    '应交税费': ['liabilities', 'currentLiabilities', 'taxesPayable'],
    '应付利息': ['liabilities', 'currentLiabilities', 'interestPayable'],
    '应付股利': ['liabilities', 'currentLiabilities', 'dividendsPayable'],
    '其他应付款': ['liabilities', 'currentLiabilities', 'otherPayables'],
    '一年内到期的非流动负债': ['liabilities', 'currentLiabilities', 'nonCurrentLiabilitiesDueWithinOneYear'],
    '其他流动负债': ['liabilities', 'currentLiabilities', 'otherCurrentLiabilities'],
    '流动负债合计': ['liabilities', 'currentLiabilities', 'totalCurrentLiabilities'],
    
    '长期借款': ['liabilities', 'nonCurrentLiabilities', 'longTermLoans'],
    '应付债券': ['liabilities', 'nonCurrentLiabilities', 'bondsPayable'],
    '长期应付款': ['liabilities', 'nonCurrentLiabilities', 'longTermPayables'],
    '专项应付款': ['liabilities', 'nonCurrentLiabilities', 'specialPayables'],
    '预计负债': ['liabilities', 'nonCurrentLiabilities', 'estimatedLiabilities'],
    '递延所得税负债': ['liabilities', 'nonCurrentLiabilities', 'deferredTaxLiabilities'],
    '其他非流动负债': ['liabilities', 'nonCurrentLiabilities', 'otherNonCurrentLiabilities'],
    '非流动负债合计': ['liabilities', 'nonCurrentLiabilities', 'totalNonCurrentLiabilities'],
    
    '实收资本': ['equity', 'paidInCapital'],
    '资本公积': ['equity', 'capitalReserve'],
    '盈余公积': ['equity', 'surplusReserve'],
    '未分配利润': ['equity', 'undistributedProfits'],
    '所有者权益合计': ['equity', 'totalEquity'],
    
    '资产总计': ['assets', 'totalAssets'],
    '负债和所有者权益总计': ['totalLiabilitiesAndEquity']
  };
  
  const path = fieldMap[field];
  if (path) {
    let current = obj;
    for (let i = 0; i < path.length - 1; i++) {
      current = current[path[i]];
    }
    current[path[path.length - 1]] = value;
  }
}

/**
 * 计算资产负债表各项合计
 * @param {object} bsData - 资产负债表数据
 */
function calculateTotals(bsData) {
  // 计算流动资产合计
  bsData.assets.currentAssets.totalCurrentAssets = 
    bsData.assets.currentAssets.monetaryFunds +
    bsData.assets.currentAssets.tradingFinancialAssets +
    bsData.assets.currentAssets.notesReceivable +
    bsData.assets.currentAssets.accountsReceivable +
    bsData.assets.currentAssets.advancesToSuppliers +
    bsData.assets.currentAssets.otherReceivables +
    bsData.assets.currentAssets.inventory +
    bsData.assets.currentAssets.currentAssetsDueWithinOneYear +
    bsData.assets.currentAssets.otherCurrentAssets;

  // 计算非流动资产合计
  bsData.assets.nonCurrentAssets.totalNonCurrentAssets = 
    bsData.assets.nonCurrentAssets.financialAssetsAvailableForSale +
    bsData.assets.nonCurrentAssets.heldToMaturityInvestments +
    bsData.assets.nonCurrentAssets.longTermReceivables +
    bsData.assets.nonCurrentAssets.longTermEquityInvestments +
    bsData.assets.nonCurrentAssets.investmentProperty +
    bsData.assets.nonCurrentAssets.fixedAssets +
    bsData.assets.nonCurrentAssets.constructionInProgress +
    bsData.assets.nonCurrentAssets.engineeringMaterials +
    bsData.assets.nonCurrentAssets.fixedAssetsCleanup +
    bsData.assets.nonCurrentAssets.productiveBiologicalAssets +
    bsData.assets.nonCurrentAssets.oilAndGasAssets +
    bsData.assets.nonCurrentAssets.intangibleAssets +
    bsData.assets.nonCurrentAssets.developmentExpenditure +
    bsData.assets.nonCurrentAssets.goodwill +
    bsData.assets.nonCurrentAssets.longTermDeferredExpenses +
    bsData.assets.nonCurrentAssets.deferredTaxAssets +
    bsData.assets.nonCurrentAssets.otherNonCurrentAssets;

  // 计算资产总计
  bsData.assets.totalAssets = 
    bsData.assets.currentAssets.totalCurrentAssets + 
    bsData.assets.nonCurrentAssets.totalNonCurrentAssets;

  // 计算流动负债合计
  bsData.liabilities.currentLiabilities.totalCurrentLiabilities = 
    bsData.liabilities.currentLiabilities.shortTermLoans +
    bsData.liabilities.currentLiabilities.tradingFinancialLiabilities +
    bsData.liabilities.currentLiabilities.notesPayable +
    bsData.liabilities.currentLiabilities.accountsPayable +
    bsData.liabilities.currentLiabilities.advancesFromCustomers +
    bsData.liabilities.currentLiabilities.payrollPayable +
    bsData.liabilities.currentLiabilities.taxesPayable +
    bsData.liabilities.currentLiabilities.interestPayable +
    bsData.liabilities.currentLiabilities.dividendsPayable +
    bsData.liabilities.currentLiabilities.otherPayables +
    bsData.liabilities.currentLiabilities.nonCurrentLiabilitiesDueWithinOneYear +
    bsData.liabilities.currentLiabilities.otherCurrentLiabilities;

  // 计算非流动负债合计
  bsData.liabilities.nonCurrentLiabilities.totalNonCurrentLiabilities = 
    bsData.liabilities.nonCurrentLiabilities.longTermLoans +
    bsData.liabilities.nonCurrentLiabilities.bondsPayable +
    bsData.liabilities.nonCurrentLiabilities.longTermPayables +
    bsData.liabilities.nonCurrentLiabilities.specialPayables +
    bsData.liabilities.nonCurrentLiabilities.estimatedLiabilities +
    bsData.liabilities.nonCurrentLiabilities.deferredTaxLiabilities +
    bsData.liabilities.nonCurrentLiabilities.otherNonCurrentLiabilities;

  // 计算负债合计
  bsData.liabilities.totalLiabilities = 
    bsData.liabilities.currentLiabilities.totalCurrentLiabilities + 
    bsData.liabilities.nonCurrentLiabilities.totalNonCurrentLiabilities;

  // 计算所有者权益合计
  bsData.equity.totalEquity = 
    bsData.equity.paidInCapital +
    bsData.equity.capitalReserve +
    bsData.equity.surplusReserve +
    bsData.equity.undistributedProfits;

  // 计算负债和所有者权益总计
  bsData.totalLiabilitiesAndEquity = 
    bsData.liabilities.totalLiabilities + 
    bsData.equity.totalEquity;
}

/**
 * 验证资产负债表数据的完整性
 * @param {object} bsData - 资产负债表数据
 */
function validateBalanceSheet(bsData) {
  // 验证资产=负债+所有者权益
  const assetTotal = bsData.assets.totalAssets;
  const liabilityAndEquityTotal = bsData.totalLiabilitiesAndEquity;
  
  // 允许一定的误差范围（如小数点精度问题）
  const tolerance = Math.max(assetTotal, liabilityAndEquityTotal) * 0.001; // 0.1%容差
  
  if (Math.abs(assetTotal - liabilityAndEquityTotal) > tolerance) {
    console.warn(`资产负债表不平衡: 资产总计=${assetTotal}, 负债和所有者权益总计=${liabilityAndEquityTotal}`);
  }
}

module.exports = {
  convertPdfBsToJson,
  parseBalanceSheet
};
```

## 使用示例

```javascript
// 示例1：基本用法
const { convertPdfBsToJson } = require('./pdf-bs-converter');
const result = await convertPdfBsToJson('/path/to/balance-sheet.pdf');
console.log(result);

// 示例2：指定输出路径
await convertPdfBsToJson('/path/to/balance-sheet.pdf', '/path/to/output.json');
```

## 注意事项
1. 该技能需要安装pdfjs-dist库：`npm install pdfjs-dist`
2. 由于PDF格式多样，该技能可能无法完美解析所有格式的资产负债表
3. 对于表格格式复杂的PDF，可能需要手动调整正则表达式模式
4. 建议对转换后的JSON数据进行人工验证
5. 数值单位默认为元，如为万元请相应调整

## 依赖
- pdfjs-dist: 用于PDF解析
- Node.js fs模块: 用于文件操作

## 错误处理
- 如果PDF文件无法读取，抛出错误
- 如果解析失败，返回空对象并记录错误日志
- 如果验证失败，记录警告信息但不中断处理
</content>