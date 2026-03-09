import fs from "fs-extra";

export const parseDocument = async (content, filename) => {
    const lowerContent = content.toLowerCase();
    let parsedData = { type: 'unknown', totals: {}, items: [] };
    
    if (filename.includes('salary') || lowerContent.includes('salary') || lowerContent.includes('emp')) {
        parsedData.type = 'salary';
        return parseSalary(content);
    }
    else if (filename.includes('expense') || lowerContent.includes('expense') || lowerContent.includes('office')) {
        parsedData.type = 'expense';
        return parseExpense(content);
    }
    else if (filename.includes('gst') || lowerContent.includes('gst') || lowerContent.includes('tax')) {
        parsedData.type = 'gst';
        return parseGST(content);
    }
    else if (filename.includes('vendor') || lowerContent.includes('vendor') || lowerContent.includes('invoice')) {
        parsedData.type = 'vendor';
        return parseVendor(content);
    }

    return parsedData;
}


function parseSalary(content) {
    const lines = content.split('\n');
    let totalSalary = 0, employees = [];
    
    lines.forEach(line => {
        const match = line.match(/([₹Rs]?\s?[\d,]+(?:\.\d{2})?)/g);
        if (match) {
            const amount = parseFloat(match[0].replace(/[^0-9.]/g, ''));
            if (amount > 20000) { // Salary threshold
                employees.push({ amount, line });
                totalSalary += amount;
            }
        }
    });

    return {
        type: 'salary',
        totalSalary,
        employeeCount: employees.length,
        avgSalary: totalSalary / employees.length,
        employees,
        summary: `Total Salary: ₹${totalSalary.toLocaleString()}`
    };
}


function parseExpense(content) {
    const lines = content.split('\n');
    let totalExpense = 0, expenses = [];
    
    lines.forEach(line => {
        const vendorMatch = line.match(/([A-Za-z\s]+?)[,:\s]+[₹Rs]?\s?([\d,]+(?:\.\d{2})?)/);
        if (vendorMatch) {
            const vendor = vendorMatch[1].trim();
            const amount = parseFloat(vendorMatch[2].replace(/,/g, ''));
            expenses.push({ vendor, amount, line });
            totalExpense += amount;
        }
    });

    return {
        type: 'expense',
        totalExpense,
        expenseCount: expenses.length,
        avgExpense: totalExpense / expenses.length,
        topExpense: expenses.sort((a,b) => b.amount - a.amount)[0],
        expenses,
        summary: `Total Expense: ₹${totalExpense.toLocaleString()}`
    };
}

// 🧾 GST Parser  
function parseGST(content) {
    const cgstMatch = content.match(/cgst[:\s]+[₹Rs]?\s?([\d,]+(?:\.\d{2})?)/i);
    const sgstMatch = content.match(/sgst[:\s]+[₹Rs]?\s?([\d,]+(?:\.\d{2})?)/i);
    const igstMatch = content.match(/igst[:\s]+[₹Rs]?\s?([\d,]+(?:\.\d{2})?)/i);
    const totalTaxMatch = content.match(/total\s*tax[:\s]+[₹Rs]?\s?([\d,]+(?:\.\d{2})?)/i);
    
    return {
        type: 'gst',
        cgst: cgstMatch ? parseFloat(cgstMatch[1].replace(/,/g, '')) : 0,
        sgst: sgstMatch ? parseFloat(sgstMatch[1].replace(/,/g, '')) : 0,
        igst: igstMatch ? parseFloat(igstMatch[1].replace(/,/g, '')) : 0,
        totalTax: totalTaxMatch ? parseFloat(totalTaxMatch[1].replace(/,/g, '')) : 0,
        summary: `Total GST: ₹${((cgstMatch ? parseFloat(cgstMatch[1].replace(/,/g, '')) : 0) + 
                        (sgstMatch ? parseFloat(sgstMatch[1].replace(/,/g, '')) : 0) + 
                        (igstMatch ? parseFloat(igstMatch[1].replace(/,/g, '')) : 0)).toLocaleString()}`
    };
}

// 📦 Vendor Parser
function parseVendor(content) {
    const lines = content.split('\n');
    let vendors = [], totalPayable = 0;
    
    lines.forEach(line => {
        const vendorMatch = line.match(/([A-Za-z\s]+?)(?:,\s*amt|amount|₹|Rs)[:\s]*([₹Rs]?\s?[\d,]+(?:\.\d{2})?)/i);
        if (vendorMatch) {
            const vendor = vendorMatch[1].trim();
            const amount = parseFloat(vendorMatch[2].replace(/[^0-9.]/g, ''));
            vendors.push({ vendor, amount, line });
            totalPayable += amount;
        }
    });

    return {
        type: 'vendor',
        totalPayable,
        vendorCount: vendors.length,
        topVendor: vendors.sort((a,b) => b.amount - a.amount)[0],
        vendors,
        summary: `Total Vendor Payable: ₹${totalPayable.toLocaleString()}`
    };
}

