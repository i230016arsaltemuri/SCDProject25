
const readline = require('readline');
const db = require('./db');
const fs = require('fs');
const path = require('path');
require('./events/logger'); // Initialize event logger

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function menu() {
  console.log(`
===== NodeVault =====
1. Add Record
2. List Records
3. Update Record
4. Delete Record
5. Search Records
6. Sort Records
7. Export Data
8. Exit
=====================
  `);

  rl.question('Choose option: ', ans => {
    switch (ans.trim()) {
      case '1':
        rl.question('Enter name: ', name => {
          rl.question('Enter value: ', value => {
            db.addRecord({ name, value });
            console.log('✅ Record added successfully!');
            menu();
          });
        });
        break;

      case '2':
        const records = db.listRecords();
        if (records.length === 0) console.log('No records found.');
        else records.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        menu();
        break;

      case '3':
        rl.question('Enter record ID to update: ', id => {
          rl.question('New name: ', name => {
            rl.question('New value: ', value => {
              const updated = db.updateRecord(Number(id), name, value);
              console.log(updated ? '✅ Record updated!' : '❌ Record not found.');
              menu();
            });
          });
        });
        break;

      case '4':
        rl.question('Enter record ID to delete: ', id => {
          const deleted = db.deleteRecord(Number(id));
          console.log(deleted ? '🗑️ Record deleted!' : '❌ Record not found.');
          menu();
        });
        break;

      case '5': // Search Records
        rl.question('Enter search keyword (ID or Name): ', keyword => {
          const allRecords = db.listRecords();
          const results = allRecords.filter(r =>
            r.name.toLowerCase().includes(keyword.toLowerCase()) ||
            r.id.toString() === keyword
          );
          if (results.length === 0) console.log('No records found.');
          else {
            console.log(`Found ${results.length} matching record(s):`);
            results.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
          }
          menu();
        });
        break;

      case '6': // Sort Records
        rl.question('Sort by (name/date): ', field => {
          rl.question('Order (asc/desc): ', order => {
            let sorted = [...db.listRecords()];
            if (field.toLowerCase() === 'name') {
              sorted.sort((a, b) => a.name.localeCompare(b.name));
            } else if (field.toLowerCase() === 'date') {
              sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            } else {
              console.log('Invalid sort field.');
              return menu();
            }

            if (order.toLowerCase() === 'desc') sorted.reverse();

            console.log('Sorted Records:');
            sorted.forEach(r =>
              console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${r.createdAt}`)
            );
            menu();
          });
        });
        break;

      case '7': // ✅ EXPORT DATA FEATURE
        const data = db.listRecords();
        const filePath = path.join(__dirname, 'export.txt');

        const header =
`=== NodeVault Export ===
Date: ${new Date().toLocaleString()}
Total Records: ${data.length}
File: export.txt

`;

        const body = data
          .map(r => `ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${r.createdAt}`)
          .join('\n');

        fs.writeFileSync(filePath, header + body);

        console.log('📄 Data exported successfully to export.txt');
        menu();
        break;

      case '8':
        console.log('👋 Exiting NodeVault...');
        rl.close();
        break;

      default:
        console.log('Invalid option.');
        menu();
    }
  });
}

menu();

