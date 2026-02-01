# 示例：资产负债表PDF转JSON

假设我们有一个PDF格式的资产负债表，以下是使用本技能进行转换的示例：

## 示例输入 (PDF内容摘录)
```
资产负债表
编制单位：ABC股份有限公司                   2025年12月31日                    单位：元

资产                      期末余额        年初余额        负债和所有者权益        期末余额        年初余额
流动资产:                                    流动负债:
货币资金                  100,000,000     80,000,000    短期借款              50,000,000      40,000,000
交易性金融资产            10,000,000      5,000,000     交易性金融负债        5,000,000       3,000,000
应收账款                  80,000,000      70,000,000    应付票据              20,000,000      15,000,000
预付款项                  5,000,000       3,000,000     应付账款              30,000,000      25,000,000
其他应收款                2,000,000       1,500,000     预收款项              10,000,000      8,000,000
存货                      60,000,000      55,000,000    应付职工薪酬          5,000,000       4,000,000
流动资产合计              257,000,000     214,500,000   流动负债合计          120,000,000     95,000,000

非流动资产:                                  非流动负债:
长期股权投资              30,000,000      25,000,000    长期借款              40,000,000      45,000,000
固定资产                  200,000,000     180,000,000   应付债券              10,000,000      10,000,000
无形资产                  15,000,000      12,000,000    非流动负债合计        50,000,000      55,000,000
非流动资产合计            245,000,000     217,000,000   负债合计              170,000,000     150,000,000

资产总计                  502,000,000     431,500,000   所有者权益:
                                                      实收资本              200,000,000     200,000,000
                                                      资本公积              80,000,000      50,000,000
                                                      盈余公积              30,000,000      25,000,000
                                                      未分配利润            22,000,000      6,500,000
                                                      所有者权益合计        332,000,000     281,500,000
                                                      
                                                      负债和所有者权益总计  502,000,000     431,500,000
```

## 示例输出 (转换后的JSON)
```json
{
  "header": {
    "title": "资产负债表",
    "date": "2025-12-31",
    "company": "ABC股份有限公司"
  },
  "assets": {
    "currentAssets": {
      "monetaryFunds": 100000000,
      "tradingFinancialAssets": 10000000,
      "accountsReceivable": 80000000,
      "advancesToSuppliers": 5000000,
      "otherReceivables": 2000000,
      "inventory": 60000000,
      "totalCurrentAssets": 257000000
    },
    "nonCurrentAssets": {
      "longTermEquityInvestments": 30000000,
      "fixedAssets": 200000000,
      "intangibleAssets": 15000000,
      "totalNonCurrentAssets": 245000000
    },
    "totalAssets": 502000000
  },
  "liabilities": {
    "currentLiabilities": {
      "shortTermLoans": 50000000,
      "tradingFinancialLiabilities": 5000000,
      "notesPayable": 20000000,
      "accountsPayable": 30000000,
      "advancesFromCustomers": 10000000,
      "payrollPayable": 5000000,
      "totalCurrentLiabilities": 120000000
    },
    "nonCurrentLiabilities": {
      "longTermLoans": 40000000,
      "bondsPayable": 10000000,
      "totalNonCurrentLiabilities": 50000000
    },
    "totalLiabilities": 170000000
  },
  "equity": {
    "paidInCapital": 200000000,
    "capitalReserve": 80000000,
    "surplusReserve": 30000000,
    "undistributedProfits": 22000000,
    "totalEquity": 332000000
  },
  "totalLiabilitiesAndEquity": 502000000
}
```

## 使用代码示例

```javascript
const { convertPdfBsToJson } = require('./skills/pdf-bs-converter/SKILL');

// 异步转换PDF资产负债表
async function example() {
  try {
    // 转换资产负债表
    const result = await convertPdfBsToJson('example-balance-sheet.pdf');
    
    // 输出结果
    console.log('转换结果:', JSON.stringify(result, null, 2));
    
    // 验证资产负债表平衡
    if (result.assets.totalAssets === result.totalLiabilitiesAndEquity) {
      console.log('✓ 资产负债表平衡验证通过');
    } else {
      console.log('✗ 资产负债表不平衡');
    }
    
    // 提取关键财务指标
    const debtToAssetRatio = (result.liabilities.totalLiabilities / result.assets.totalAssets * 100).toFixed(2);
    console.log(`资产负债率: ${debtToAssetRatio}%`);
    
    return result;
  } catch (error) {
    console.error('转换失败:', error);
  }
}

// 处理图片型PDF的示例（需要OCR）
async function imageBasedExample() {
  try {
    // 对于扫描件或图片型PDF，启用OCR功能
    const result = await convertPdfBsToJson(
      'image-based-balance-sheet.pdf',  // 图片型PDF
      null,                           // 输出路径（可选）
      true                            // 启用OCR
    );
    
    console.log('图片型PDF转换结果:', JSON.stringify(result, null, 2));
    
    // 验证资产负债表平衡
    if (result.assets.totalAssets === result.totalLiabilitiesAndEquity) {
      console.log('✓ 资产负债表平衡验证通过');
    } else {
      console.log('✗ 资产负债表不平衡');
    }
    
    return result;
  } catch (error) {
    console.error('图片型PDF转换失败:', error);
  }
}

// 运行示例
example();
// imageBasedExample(); // 根据需要启用
```

这个示例展示了如何使用PDF资产负债表转JSON技能来处理真实的财务报表，并验证转换结果的准确性。