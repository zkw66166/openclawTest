const fs = require('fs');
const path = require('path');

// 测试脚本：验证PDF资产负债表转JSON技能的结构
function testSkillStructure() {
  console.log('🔍 正在验证PDF资产负债表转JSON技能...');
  
  // 检查必要的文件是否存在
  const requiredFiles = [
    'SKILL.md',
    'README.md',
    'EXAMPLE.md'
  ];
  
  let allFilesExist = true;
  
  for (const file of requiredFiles) {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${file} - 存在`);
    } else {
      console.log(`❌ ${file} - 缺失`);
      allFilesExist = false;
    }
  }
  
  if (allFilesExist) {
    console.log('\n🎉 技能结构完整！');
    console.log('\n📖 使用说明:');
    console.log('   1. 确保已安装依赖: npm install pdfjs-dist');
    console.log('   2. 调用方法: await convertPdfBsToJson(pdfPath, outputPath)');
    console.log('   3. 查看 README.md 获取详细使用说明');
    console.log('   4. 查看 EXAMPLE.md 获取使用示例');
  } else {
    console.log('\n⚠️  技能结构不完整，请检查缺失的文件');
  }
  
  // 读取SKILL.md文件内容并检查关键部分
  try {
    const skillContent = fs.readFileSync(path.join(__dirname, 'SKILL.md'), 'utf8');
    
    console.log('\n📋 功能检查:');
    
    const hasConversionFunction = skillContent.includes('convertPdfBsToJson');
    const hasParseFunction = skillContent.includes('parseBalanceSheet');
    const hasValidation = skillContent.includes('validateBalanceSheet');
    const hasCalculateTotals = skillContent.includes('calculateTotals');
    
    console.log(hasConversionFunction ? '✅ 转换函数存在' : '❌ 转换函数缺失');
    console.log(hasParseFunction ? '✅ 解析函数存在' : '❌ 解析函数缺失');
    console.log(hasValidation ? '✅ 验证函数存在' : '❌ 验证函数缺失');
    console.log(hasCalculateTotals ? '✅ 计算函数存在' : '❌ 计算函数缺失');
    
    console.log('\n✨ PDF资产负债表转JSON技能准备就绪！');
  } catch (error) {
    console.error('❌ 读取技能文件时出错:', error.message);
  }
}

// 运行测试
testSkillStructure();