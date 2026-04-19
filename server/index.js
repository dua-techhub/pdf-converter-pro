const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { PDFDocument, StandardFonts, rgb, degrees } = require('pdf-lib');
const sharp = require('sharp');
const Jimp = require('jimp');
const { createCanvas } = require('canvas');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const officegen = require('officegen');
const XLSX = require('xlsx');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Ensure directories exist
const ensureDirectories = () => {
  const dirs = ['uploads', 'processed'];
  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      console.log(`Created directory: ${dir}`);
    }
  });
};

ensureDirectories();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, 
    files: 20 
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    if (allowedTypes.includes(file.mimetype) || file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, Word, Excel, and image files are allowed.'), false);
    }
  }
});

// Error handling middleware
const handleMulterErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size is 50MB.' });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Too many files. Maximum is 20 files.' });
    }
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  
  if (err.message === 'Invalid file type. Only PDF and image files are allowed.') {
    return res.status(400).json({ error: err.message });
  }
  
  next(err);
};

app.use(handleMulterErrors);

app.get('/', (req, res) => {
  res.json({ message: 'PDF Tools API Server' });
});

app.post('/api/merge-pdfs', upload.array('pdfs'), async (req, res) => {
  try {
    if (!req.files || req.files.length < 2) {
      return res.status(400).json({ error: 'Please upload at least 2 PDF files' });
    }

    const mergedPdf = await PDFDocument.create();

    for (const file of req.files) {
      const pdfBytes = fs.readFileSync(file.path);
      const pdf = await PDFDocument.load(pdfBytes);
      const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      
      pages.forEach((page) => mergedPdf.addPage(page));
    }

    const pdfBytes = await mergedPdf.save();
    const outputPath = path.join('processed', `merged-${Date.now()}.pdf`);
    
    fs.writeFileSync(outputPath, pdfBytes);

    req.files.forEach(file => {
      fs.unlinkSync(file.path);
    });

    res.json({
      success: true,
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      filename: path.basename(outputPath)
    });
  } catch (error) {
    console.error('Error merging PDFs:', error);
    res.status(500).json({ error: 'Failed to merge PDFs' });
  }
});

// Split PDF endpoint
app.post('/api/split-pdf', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const { pages } = req.body;
    if (!pages) {
      return res.status(400).json({ error: 'Please specify pages to extract' });
    }

    const pdfBytes = fs.readFileSync(req.file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    const totalPages = pdf.getPageCount();

    let pageNumbers = [];
    if (pages.includes('-')) {
      const [start, end] = pages.split('-').map(n => parseInt(n));
      for (let i = start; i <= Math.min(end, totalPages); i++) {
        pageNumbers.push(i - 1); 
      }
    } else {
      pageNumbers = pages.split(',').map(n => parseInt(n.trim()) - 1).filter(n => n >= 0 && n < totalPages);
    }

    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdf, pageNumbers);
    copiedPages.forEach(page => newPdf.addPage(page));

    const newPdfBytes = await newPdf.save();
    const outputPath = path.join('processed', `split-${Date.now()}.pdf`);
    
    fs.writeFileSync(outputPath, newPdfBytes);
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      filename: path.basename(outputPath)
    });
  } catch (error) {
    console.error('Error splitting PDF:', error);
    res.status(500).json({ error: 'Failed to split PDF' });
  }
});

// Rotate PDF endpoint
app.post('/api/rotate-pdf', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const { rotation } = req.body;
    const rotationAngle = parseInt(rotation) || 90;

    const pdfBytes = fs.readFileSync(req.file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    
    const pages = pdf.getPages();
    pages.forEach(page => {
      page.setRotation(degrees(rotationAngle));
    });

    const rotatedPdfBytes = await pdf.save();
    const outputPath = path.join('processed', `rotated-${Date.now()}.pdf`);
    
    fs.writeFileSync(outputPath, rotatedPdfBytes);
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      filename: path.basename(outputPath)
    });
  } catch (error) {
    console.error('Error rotating PDF:', error);
    res.status(500).json({ error: 'Failed to rotate PDF' });
  }
});

// Watermark PDF endpoint
app.post('/api/watermark-pdf', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const { text, opacity } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Please provide watermark text' });
    }

    const pdfBytes = fs.readFileSync(req.file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    const helveticaFont = await pdf.embedFont(StandardFonts.Helvetica);
    
    const pages = pdf.getPages();
    const watermarkOpacity = parseFloat(opacity) || 0.3;

    pages.forEach(page => {
      const { width, height } = page.getSize();
      page.drawText(text, {
        x: width / 2 - (text.length * 8),
        y: height / 2,
        size: 50,
        font: helveticaFont,
        color: rgb(0.5, 0.5, 0.5),
        opacity: watermarkOpacity,
        rotate: degrees(-45),
      });
    });

    const watermarkedPdfBytes = await pdf.save();
    const outputPath = path.join('processed', `watermarked-${Date.now()}.pdf`);
    
    fs.writeFileSync(outputPath, watermarkedPdfBytes);
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      filename: path.basename(outputPath)
    });
  } catch (error) {
    console.error('Error adding watermark:', error);
    res.status(500).json({ error: 'Failed to add watermark' });
  }
});

// Protect PDF endpoint
app.post('/api/protect-pdf', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ error: 'Please provide a password' });
    }

    const pdfBytes = fs.readFileSync(req.file.path);
    const pdf = await PDFDocument.load(pdfBytes);
    
    
    const protectedPdfBytes = await pdf.save({
      userPassword: password,
      ownerPassword: password + '_owner',
      permissions: {
        printing: 'lowResolution',
        modifying: false,
        copying: false,
        annotating: false,
        fillingForms: false,
        contentAccessibility: false,
        documentAssembly: false
      }
    });

    const outputPath = path.join('processed', `protected-${Date.now()}.pdf`);
    
    fs.writeFileSync(outputPath, protectedPdfBytes);
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      filename: path.basename(outputPath)
    });
  } catch (error) {
    console.error('Error protecting PDF:', error);
    res.status(500).json({ error: 'Failed to protect PDF. Password protection may not be fully supported.' });
  }
});

// PDF to Images endpoint
app.post('/api/pdf-to-images', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

    const timestamp = Date.now();
    const outputDir = path.join('processed', `pdf-images-${timestamp}`);
    
    
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    try {
      const pdfBuffer = fs.readFileSync(req.file.path);
      
      let pdfText = '';
      try {
        const data = await pdfParse(pdfBuffer);
        pdfText = data.text || '';
      } catch (textError) {
        console.log('Could not extract text, will create basic page representations');
      }

      const pdf = await PDFDocument.load(pdfBuffer);
      const pageCount = pdf.getPageCount();

      const images = [];

      const textPerPage = pdfText ? pdfText.split('\n\n\n') : [];
      if (textPerPage.length < pageCount) {
        const wordsPerPage = Math.ceil(pdfText.split(' ').length / pageCount);
        const words = pdfText.split(' ');
        textPerPage.length = 0;
        for (let i = 0; i < pageCount; i++) {
          const startIndex = i * wordsPerPage;
          const endIndex = Math.min((i + 1) * wordsPerPage, words.length);
          textPerPage.push(words.slice(startIndex, endIndex).join(' '));
        }
      }

      for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
        try {
          const page = pdf.getPage(pageNum - 1);
          const { width, height } = page.getSize();

          const scaledWidth = Math.min(800, width * 0.75);
          const scaledHeight = Math.min(1200, height * 0.75);
          const canvas = createCanvas(scaledWidth, scaledHeight);
          const ctx = canvas.getContext('2d');

         
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, scaledWidth, scaledHeight);
          
        
          ctx.strokeStyle = '#e0e0e0';
          ctx.lineWidth = 1;
          ctx.strokeRect(0, 0, scaledWidth, scaledHeight);

        
          ctx.fillStyle = '#2563eb';
          ctx.font = 'bold 18px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(`Page ${pageNum}`, scaledWidth / 2, 30);

          
          const pageText = textPerPage[pageNum - 1] || '';
          if (pageText && pageText.trim()) {
            ctx.fillStyle = '#1f2937';
            ctx.font = '12px Arial';
            ctx.textAlign = 'left';

            // Word wrap text
            const lines = [];
            const words = pageText.trim().split(' ');
            let currentLine = '';
            const maxWidth = scaledWidth - 40;

            words.forEach(word => {
              const testLine = currentLine + (currentLine ? ' ' : '') + word;
              const metrics = ctx.measureText(testLine);
              if (metrics.width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = word;
              } else {
                currentLine = testLine;
              }
            });
            if (currentLine) lines.push(currentLine);

         
            const maxLines = Math.floor((scaledHeight - 80) / 16);
            const displayLines = lines.slice(0, maxLines);
            
            displayLines.forEach((line, index) => {
              ctx.fillText(line, 20, 60 + (index * 16));
            });

            
            if (lines.length > maxLines) {
              ctx.fillStyle = '#6b7280';
              ctx.font = 'italic 12px Arial';
              ctx.fillText('...content continues...', 20, 60 + (maxLines * 16));
            }

          } else {
          
            ctx.fillStyle = '#6b7280';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('This page contains non-text content', scaledWidth / 2, scaledHeight / 2 - 20);
            ctx.fillText('(images, graphics, or complex layouts)', scaledWidth / 2, scaledHeight / 2);
            ctx.fillText('that cannot be rendered in this format', scaledWidth / 2, scaledHeight / 2 + 20);
          }

         
          ctx.fillStyle = '#9ca3af';
          ctx.font = '10px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(`Original: ${Math.round(width)} × ${Math.round(height)} pts`, scaledWidth / 2, scaledHeight - 10);

      
          const pngBuffer = canvas.toBuffer('image/png');

        
          const filename = `page-${pageNum}.png`;
          const encodedFilename = `${timestamp}-${filename}`;
          const imagePath = path.join('processed', encodedFilename);
          
          fs.writeFileSync(imagePath, pngBuffer);

          images.push({
            page: pageNum,
            downloadUrl: `/api/download/${encodedFilename}`,
            filename: filename
          });

        } catch (pageError) {
          console.error(`Error processing page ${pageNum}:`, pageError);
         letely
        }
      }

      fs.unlinkSync(req.file.path);

      try {
        if (fs.existsSync(outputDir)) {
          fs.rmdirSync(outputDir);
        }
      } catch (err) {
        console.error('Error cleaning up output directory:', err);
      }

   
      setTimeout(() => {
        try {
          images.forEach(image => {
            const filePath = path.join('processed', image.downloadUrl.split('/').pop());
            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }
          });
        } catch (err) {
          console.error('Error cleaning up image files:', err);
        }
      }, 300000); 

      if (images.length === 0) {
        return res.status(500).json({ 
          error: 'Failed to convert any pages from the PDF. The file may be corrupted or use unsupported features.' 
        });
      }

      res.json({
        success: true,
        images: images,
        message: `Successfully converted ${images.length} PDF page(s) to images with extracted text content.`
      });

    } catch (conversionError) {
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      console.error('PDF conversion error:', conversionError);
      res.status(500).json({ 
        error: 'Failed to convert PDF to images. The PDF might be corrupted or password-protected.' 
      });
    }

  } catch (error) {
    console.error('Error converting PDF to images:', error);
    
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ error: 'Failed to convert PDF to images' });
  }
});

app.post('/api/images-to-pdf', upload.array('images'), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'Please upload at least one image file' });
    }

    const pdf = await PDFDocument.create();

    for (const file of req.files) {
      let imageBytes;
      
     
      if (file.mimetype === 'image/png') {
        imageBytes = await sharp(file.path).png().toBuffer();
      } else if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg') {
        imageBytes = await sharp(file.path).jpeg().toBuffer();
      } else {
     
        imageBytes = await sharp(file.path).jpeg().toBuffer();
      }

      let image;
      if (file.mimetype === 'image/png' || file.originalname.toLowerCase().endsWith('.png')) {
        image = await pdf.embedPng(imageBytes);
      } else {
        image = await pdf.embedJpg(imageBytes);
      }

      const page = pdf.addPage();
      const { width, height } = page.getSize();
      const imageAspectRatio = image.width / image.height;
      const pageAspectRatio = width / height;

      let imageWidth, imageHeight;
      if (imageAspectRatio > pageAspectRatio) {
        imageWidth = width - 40; 
        imageHeight = imageWidth / imageAspectRatio;
      } else {
        imageHeight = height - 40; 
        imageWidth = imageHeight * imageAspectRatio;
      }

      page.drawImage(image, {
        x: (width - imageWidth) / 2,
        y: (height - imageHeight) / 2,
        width: imageWidth,
        height: imageHeight,
      });
    }

    const pdfBytes = await pdf.save();
    const outputPath = path.join('processed', `images-to-pdf-${Date.now()}.pdf`);
    
    fs.writeFileSync(outputPath, pdfBytes);

   
    req.files.forEach(file => {
      fs.unlinkSync(file.path);
    });

    res.json({
      success: true,
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      filename: path.basename(outputPath)
    });
  } catch (error) {
    console.error('Error converting images to PDF:', error);
    res.status(500).json({ error: 'Failed to convert images to PDF' });
  }
});

// PDF to Word endpoint
app.post('/api/pdf-to-word', upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF file' });
    }

   
    const pdfBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(pdfBuffer);
    let extractedText = data.text;

    if (!extractedText || extractedText.trim().length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'No text content found in the PDF file' });
    }

   
    const cleanText = (text) => {
      return text
        .replace(/\r\n/g, '\n')    
        .replace(/\r/g, '\n')     
        .replace(/\f/g, '\n\n')   
        .replace(/\t/g, '    ')   
        .replace(/\s+\n/g, '\n')   
        .replace(/\n{3,}/g, '\n\n') 
        .trim();
    };

    extractedText = cleanText(extractedText);

    
    const docx = officegen('docx');
    
    
    docx.setDocTitle('Converted from PDF');
    docx.setDocSubject('PDF to Word Conversion');
    
   
    const titlePObj = docx.createP();
    titlePObj.addText('Converted from PDF', { bold: true, font_size: 16, color: '1f4788' });
    titlePObj.addText('', { breakLine: true });

    const paragraphs = extractedText.split('\n\n').filter(p => p.trim());
    
    paragraphs.forEach((paragraph, index) => {
      if (paragraph.trim()) {
        const pObj = docx.createP();
        
        
        const cleanParagraph = paragraph.trim();
        if (cleanParagraph.length > 1000) {
          const sentences = cleanParagraph.split('. ');
          let currentChunk = '';
          
          sentences.forEach((sentence, sentenceIndex) => {
            if (currentChunk.length + sentence.length > 800) {
              if (currentChunk) {
                const chunkObj = docx.createP();
                chunkObj.addText(currentChunk.trim(), { font_size: 11 });
                currentChunk = sentence + (sentenceIndex < sentences.length - 1 ? '. ' : '');
              }
            } else {
              currentChunk += sentence + (sentenceIndex < sentences.length - 1 ? '. ' : '');
            }
          });
          
          if (currentChunk) {
            pObj.addText(currentChunk.trim(), { font_size: 11 });
          }
        } else {
          pObj.addText(cleanParagraph, { font_size: 11 });
        }
        
       
        if (index < paragraphs.length - 1) {
          pObj.addText('', { breakLine: true });
        }
      }
    });

    const timestamp = Date.now();
    const outputPath = path.join('processed', `pdf-to-word-${timestamp}.docx`);
    
   
    const out = fs.createWriteStream(outputPath);
    docx.generate(out);

    out.on('close', () => {
     
      fs.unlinkSync(req.file.path);

      res.json({
        success: true,
        downloadUrl: `/api/download/${path.basename(outputPath)}`,
        filename: path.basename(outputPath)
      });
    });

    out.on('error', (err) => {
      console.error('Error generating Word document:', err);
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      res.status(500).json({ error: 'Failed to generate Word document' });
    });

  } catch (error) {
    console.error('Error converting PDF to Word:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to convert PDF to Word' });
  }
});

// Word to PDF endpoint
app.post('/api/word-to-pdf', upload.single('word'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a Word file' });
    }

   
    const result = await mammoth.extractRawText({ path: req.file.path });
    let extractedText = result.value;

    if (!extractedText || extractedText.trim().length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'No text content found in the Word file' });
    }

  
    const cleanText = (text) => {
      return text
    
        .replace(/[""]/g, '"')  
        .replace(/['']/g, "'")  
        .replace(/[—–]/g, '-') 
        .replace(/…/g, '...')   
        .replace(/•/g, '* ')   
        .replace(/●/g, '* ') 
        .replace(/○/g, 'o ')  
        .replace(/[^\x00-\x7F]/g, '?') 
        .replace(/\s+/g, ' ')   
        .trim();
    };

    extractedText = cleanText(extractedText);

    
    const pdfDoc = await PDFDocument.create();
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    
   
    console.log('Extracted text length:', extractedText.length);
    console.log('First 500 characters:', extractedText.substring(0, 500));
   
    const paragraphs = extractedText.split(/\n\s*\n|\r\n\s*\r\n/).filter(p => p.trim());
    console.log('Total paragraphs found:', paragraphs.length);
    
    if (paragraphs.length === 0) {

      const fullText = extractedText.trim();
      if (!fullText) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'No readable text content found in the Word file' });
      }
      paragraphs.push(fullText);
    }
    
    
    const pageWidth = 595;
    const pageHeight = 842;
    const margin = 50;
    const fontSize = 11;
    const lineHeight = 16;
    const maxLineWidth = pageWidth - (margin * 2);
    const maxLinesPerPage = Math.floor((pageHeight - 100) / lineHeight);
    
    let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
    let currentY = pageHeight - margin;
    let pageNumber = 1;
    let lineCount = 0;
    
   
    const wrapText = (text, maxWidth) => {
      const words = text.split(/\s+/);
      const lines = [];
      let currentLine = '';
      
      for (const word of words) {
        const testLine = currentLine ? currentLine + ' ' + word : word;
        
        const approximateWidth = testLine.length * (fontSize * 0.6);
        
        if (approximateWidth > maxWidth && currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = testLine;
        }
      }
      
      if (currentLine) {
        lines.push(currentLine);
      }
      
      return lines;
    };
    
  
    currentPage.drawText(`Page ${pageNumber}`, {
      x: pageWidth - margin - 50,
      y: pageHeight - 20,
      size: 10,
      font: helveticaFont,
    });
    
   
    for (let paragraphIndex = 0; paragraphIndex < paragraphs.length; paragraphIndex++) {
      const paragraph = paragraphs[paragraphIndex].trim();
      if (!paragraph) continue;
      
      console.log(`Processing paragraph ${paragraphIndex + 1}, length: ${paragraph.length}`);
      
     
      const lines = wrapText(paragraph, maxLineWidth);
      console.log(`Paragraph ${paragraphIndex + 1} wrapped into ${lines.length} lines`);
      
      
      for (const line of lines) {
     
        if (lineCount >= maxLinesPerPage || currentY <= margin) {
          pageNumber++;
          currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
          currentY = pageHeight - margin;
          lineCount = 0;
          
      
          currentPage.drawText(`Page ${pageNumber}`, {
            x: pageWidth - margin - 50,
            y: pageHeight - 20,
            size: 10,
            font: helveticaFont,
          });
        }
        
        // Draw the line
        if (line.trim()) {
          try {
            currentPage.drawText(line.trim(), {
              x: margin,
              y: currentY,
              size: fontSize,
              font: helveticaFont,
            });
          } catch (drawError) {
            console.warn('Skipping line due to encoding error:', line.substring(0, 50) + '...');
          }
        }
        
        currentY -= lineHeight;
        lineCount++;
      }
      
    
      if (paragraphIndex < paragraphs.length - 1) {
        currentY -= lineHeight;
        lineCount++;
      }
    }

    const pdfBytes = await pdfDoc.save();
    const timestamp = Date.now();
    const outputPath = path.join('processed', `word-to-pdf-${timestamp}.pdf`);
    
    fs.writeFileSync(outputPath, pdfBytes);
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      filename: path.basename(outputPath)
    });

  } catch (error) {
    console.error('Error converting Word to PDF:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to convert Word to PDF' });
  }
});

// Excel to PDF endpoint
app.post('/api/excel-to-pdf', upload.single('excel'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload an Excel file' });
    }

   
    const workbook = XLSX.readFile(req.file.path);
    const sheetNames = workbook.SheetNames;

    if (sheetNames.length === 0) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'No sheets found in the Excel file' });
    }

   
    const pdfDoc = await PDFDocument.create();
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    
    sheetNames.forEach((sheetName, sheetIndex) => {
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      if (jsonData.length > 0) {
        const page = pdfDoc.addPage([842, 595]); 
        
       
        page.drawText(`Sheet: ${sheetName}`, {
          x: 50,
          y: 550,
          size: 16,
          font: helveticaFont,
        });

       
        let yPosition = 520;
        const maxRows = Math.min(jsonData.length, 30); 
        
        for (let i = 0; i < maxRows && yPosition > 50; i++) {
          const row = jsonData[i];
          if (Array.isArray(row)) {
            const rowText = row.slice(0, 10).map(cell => {
              let cellValue = String(cell || '').substring(0, 15);
           
              return cellValue
                .replace(/[^\x00-\x7F]/g, '?') 
                .replace(/\s+/g, ' ')
                .trim();
            }).join(' | ');
            
            if (rowText.trim()) {
              try {
                page.drawText(rowText, {
                  x: 50,
                  y: yPosition,
                  size: 10,
                  font: helveticaFont,
                });
                yPosition -= 15;
              } catch (drawError) {
                console.warn('Skipping row due to encoding error:', rowText.substring(0, 30) + '...');
                yPosition -= 15; 
              }
            } else {
              yPosition -= 15;
            }
          }
        }

        if (jsonData.length > maxRows) {
          page.drawText('... (data truncated)', {
            x: 50,
            y: yPosition,
            size: 10,
            font: helveticaFont,
          });
        }
      }
    });

    const pdfBytes = await pdfDoc.save();
    const timestamp = Date.now();
    const outputPath = path.join('processed', `excel-to-pdf-${timestamp}.pdf`);
    
    fs.writeFileSync(outputPath, pdfBytes);
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      filename: path.basename(outputPath)
    });

  } catch (error) {
    console.error('Error converting Excel to PDF:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to convert Excel to PDF' });
  }
});

app.get('/api/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'processed', filename);
  
  if (fs.existsSync(filePath)) {
    res.download(filePath, (err) => {
      if (err) {
        console.error('Download error:', err);
      } else {
        setTimeout(() => {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }, 10000);
      }
    });
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});


const cleanupFiles = (files) => {
  if (Array.isArray(files)) {
    files.forEach(file => {
      try {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      } catch (err) {
        console.error('Error cleaning up file:', file.path, err.message);
      }
    });
  } else if (files && files.path) {
    try {
      if (fs.existsSync(files.path)) {
        fs.unlinkSync(files.path);
      }
    } catch (err) {
      console.error('Error cleaning up file:', files.path, err.message);
    }
  }
};

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  
 
  if (req.files) {
    cleanupFiles(req.files);
  }
  if (req.file) {
    cleanupFiles(req.file);
  }
  
  res.status(500).json({ 
    error: 'Internal server error occurred',
    message: err.message || 'Something went wrong'
  });
});

// Handle 404
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  

  try {
    if (fs.existsSync('uploads')) {
      const files = fs.readdirSync('uploads');
      files.forEach(file => {
        fs.unlinkSync(path.join('uploads', file));
      });
    }
    
    if (fs.existsSync('processed')) {
      const files = fs.readdirSync('processed');
      files.forEach(file => {
        fs.unlinkSync(path.join('processed', file));
      });
    }
  } catch (err) {
    console.error('Error during cleanup:', err);
  }
  
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  POST /api/merge-pdfs - Merge multiple PDF files');
  console.log('  POST /api/split-pdf - Split PDF by pages');
  console.log('  POST /api/rotate-pdf - Rotate PDF pages');
  console.log('  POST /api/watermark-pdf - Add watermark to PDF');
  console.log('  POST /api/protect-pdf - Password protect PDF');
  console.log('  POST /api/pdf-to-images - Convert PDF to images');
  console.log('  POST /api/images-to-pdf - Convert images to PDF');
  console.log('  POST /api/pdf-to-word - Convert PDF to Word document');
  console.log('  POST /api/word-to-pdf - Convert Word to PDF');
  console.log('  POST /api/excel-to-pdf - Convert Excel to PDF');
  console.log('  GET /api/download/:filename - Download processed files');
});