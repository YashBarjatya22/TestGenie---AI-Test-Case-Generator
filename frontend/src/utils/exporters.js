import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';

function flattenCases(record) {
  const all = [];

  const pushGroup = (group, type) => {
    group.forEach((item) => {
      all.push({
        category: type,
        id: item.id,
        description: item.description,
        steps: item.steps.join(' | '),
        expectedResult: item.expectedResult,
      });
    });
  };

  pushGroup(record.functionalTestCases || [], 'Functional');
  pushGroup(record.edgeTestCases || [], 'Edge');
  pushGroup(record.negativeTestCases || [], 'Negative');
  pushGroup(record.unitTests || [], 'Unit');

  return all;
}

export function downloadCsv(record) {
  const rows = flattenCases(record);
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `testgenie-${record._id || Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadPdf(record) {
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text('TestGenie - AI Generated Test Cases', 14, 16);

  doc.setFontSize(10);
  doc.text(`Requirement: ${record.requirement}`.slice(0, 180), 14, 24);

  autoTable(doc, {
    startY: 30,
    head: [['Category', 'ID', 'Description', 'Steps', 'Expected Result']],
    body: flattenCases(record).map((row) => [
      row.category,
      row.id,
      row.description,
      row.steps,
      row.expectedResult,
    ]),
    styles: {
      fontSize: 8,
      cellPadding: 2,
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { cellWidth: 18 },
      1: { cellWidth: 16 },
      2: { cellWidth: 36 },
      3: { cellWidth: 70 },
      4: { cellWidth: 50 },
    },
  });

  const bugRows = (record.possibleBugs || []).map((item) => [item.title, item.reasoning, item.severity]);

  if (bugRows.length) {
    autoTable(doc, {
      head: [['Predicted Bug', 'Reasoning', 'Severity']],
      body: bugRows,
      startY: doc.lastAutoTable.finalY + 8,
      styles: {
        fontSize: 8,
        cellPadding: 2,
        overflow: 'linebreak',
      },
    });
  }

  doc.save(`testgenie-${record._id || Date.now()}.pdf`);
}
