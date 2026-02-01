# 智能财税咨询系统集成PDF转JSON技能指南

## 概述

本文档详细介绍如何将PDF资产负债表转JSON转换器技能集成到您的智能财税咨询系统中。您的系统后端采用Python FastAPI，前端使用React + Vite，需要将PDF财务报告导入SQLite数据库。

## 方案一：Node.js子进程调用

在FastAPI后端创建一个接口来调用Node.js技能：

```python
import subprocess
import json
import tempfile
import os
from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel

app = FastAPI()

class ConversionResult(BaseModel):
    success: bool
    message: str
    data: dict = None

@app.post("/convert-pdf-bs/", response_model=ConversionResult)
async def convert_pdf_balance_sheet(file: UploadFile = File(...)):
    """
    将PDF资产负债表转换为JSON格式并存储到SQLite
    """
    # 保存上传的PDF到临时文件
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_pdf:
        temp_pdf.write(await file.read())
        temp_pdf_path = temp_pdf.name

    try:
        # 调用Node.js技能
        node_script = f"""
        const {{ convertPdfBsToJson }} = require('./skills/pdf-bs-converter/SKILL');
        convertPdfBsToJson('{temp_pdf_path}', null, false)
            .then(result => console.log(JSON.stringify(result)))
            .catch(err => console.error(JSON.stringify({{ error: err.message }})));
        """
        
        # 创建临时JS文件
        with tempfile.NamedTemporaryFile(mode='w', delete=False, suffix=".js") as temp_js:
            temp_js.write(node_script)
            temp_js_path = temp_js.name
        
        # 执行Node.js脚本
        result = subprocess.run(['node', temp_js_path], 
                               capture_output=True, text=True, timeout=30)
        
        # 清理临时JS文件
        os.unlink(temp_js_path)
        
        if result.returncode == 0:
            converted_data = json.loads(result.stdout.strip())
            
            # 将数据存储到SQLite数据库
            store_bs_in_sqlite(converted_data)
            
            return ConversionResult(
                success=True,
                message="PDF资产负债表转换成功",
                data=converted_data
            )
        else:
            return ConversionResult(
                success=False,
                message=f"转换失败: {result.stderr}",
                data=None
            )
    
    finally:
        # 清理临时PDF文件
        os.unlink(temp_pdf_path)

def store_bs_in_sqlite(bs_data):
    """
    将资产负债表数据存储到SQLite数据库
    """
    import sqlite3
    from datetime import datetime
    
    conn = sqlite3.connect("financial_data.db")
    cursor = conn.cursor()
    
    # 创建表（如果不存在）
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS balance_sheets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            company_name TEXT,
            report_date TEXT,
            assets_json TEXT,
            liabilities_json TEXT,
            equity_json TEXT,
            total_assets REAL,
            total_liabilities REAL,
            total_equity REAL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # 插入数据
    cursor.execute("""
        INSERT INTO balance_sheets (
            company_name, report_date, assets_json, liabilities_json, 
            equity_json, total_assets, total_liabilities, total_equity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        bs_data['header']['company'],
        bs_data['header']['date'],
        json.dumps(bs_data['assets']),
        json.dumps(bs_data['liabilities']),
        json.dumps(bs_data['equity']),
        bs_data['assets']['totalAssets'],
        bs_data['liabilities']['totalLiabilities'],
        bs_data['equity']['totalEquity']
    ))
    
    conn.commit()
    conn.close()
```

## 方案二：使用Node.js中间层服务

创建一个独立的Node.js服务来封装技能：

```javascript
// balance-sheet-service.js
const express = require('express');
const multer = require('multer');
const { convertPdfBsToJson } = require('./skills/pdf-bs-converter/SKILL');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(express.json());

app.post('/convert', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file provided' });
    }
    
    // 转换PDF到JSON
    const result = await convertPdfBsToJson(req.file.path);
    
    // 可选：直接发送到您的SQLite数据库
    // 这里可以调用Python后端的API来存储数据
    
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(3001, () => {
  console.log('Balance Sheet Service running on port 3001');
});
```

然后在FastAPI中调用这个服务：

```python
import httpx
from fastapi import FastAPI, UploadFile, File

@app.post("/convert-via-service/")
async def convert_via_service(file: UploadFile = File(...)):
    """
    通过Node.js中间层服务转换PDF
    """
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://localhost:3001/convert",
            files={"pdf": (file.filename, await file.read(), file.content_type)}
        )
        
        if response.status_code == 200:
            result = response.json()
            # 存储到SQLite
            store_bs_in_sqlite(result['data'])
            return result
        else:
            return {"success": False, "error": "Conversion failed"}
```

## 方案三：Docker容器化部署

创建一个Dockerfile来封装整个环境：

```dockerfile
FROM node:18-alpine

WORKDIR /app

# 安装依赖
RUN apk add --no-cache python3 py3-pip tesseract-ocr tesseract-ocr-data-chi_sim tesseract-ocr-data-chi_tra

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

## 前端React组件集成示例

```jsx
// BalanceSheetUploader.jsx
import React, { useState } from 'react';

export default function BalanceSheetUploader() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/convert-pdf-bs/', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="balance-sheet-uploader">
      <form onSubmit={handleSubmit}>
        <input type="file" accept=".pdf" onChange={handleFileChange} />
        <button type="submit" disabled={!file || loading}>
          {loading ? 'Processing...' : 'Convert PDF'}
        </button>
      </form>
      
      {result && (
        <div className="result">
          <h3>Conversion Result:</h3>
          <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
```

## SQLite数据库结构建议

```sql
-- 资产负债表主表
CREATE TABLE balance_sheets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_name TEXT NOT NULL,
    report_date DATE NOT NULL,
    fiscal_year INTEGER,
    currency TEXT DEFAULT 'CNY',
    total_assets REAL,
    total_liabilities REAL,
    total_equity REAL,
    data_json TEXT, -- 完整的JSON数据
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 资产明细表
CREATE TABLE assets_details (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    balance_sheet_id INTEGER,
    category TEXT, -- 'current' or 'non_current'
    item_name TEXT,
    amount REAL,
    FOREIGN KEY (balance_sheet_id) REFERENCES balance_sheets (id)
);

-- 负债明细表
CREATE TABLE liabilities_details (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    balance_sheet_id INTEGER,
    category TEXT, -- 'current' or 'non_current'
    item_name TEXT,
    amount REAL,
    FOREIGN KEY (balance_sheet_id) REFERENCES balance_sheets (id)
);
```

## 集成步骤

1. **环境准备**：确保系统中安装了Node.js和Python
2. **依赖安装**：在项目根目录运行`npm install pdfjs-dist tesseract.js`
3. **文件放置**：将`skills/pdf-bs-converter`目录复制到项目中
4. **FastAPI集成**：将方案一中的代码集成到您的FastAPI应用
5. **数据库配置**：根据建议的表结构创建SQLite数据库
6. **前端集成**：将React组件添加到您的Vite应用中

## 注意事项

- 对于图片型PDF，需要启用OCR功能（第三个参数设为true）
- 确保服务器有足够的内存和CPU资源来处理大型PDF文件
- 实施适当的错误处理和日志记录
- 考虑文件大小限制和安全检查
- 在生产环境中实施适当的身份验证和授权

这样的架构允许您：
1. 通过FastAPI后端接收PDF文件
2. 调用Node.js技能进行转换
3. 将转换结果存储到SQLite数据库
4. 通过React前端提供用户界面

您可以根据具体需求选择最适合的方案。方案一是最直接的，而方案二提供了更好的解耦和可扩展性。