const db = require('./db');

const pilots = [
  'John Smith',
  'Sarah Johnson',
  'Michael Brown',
  'Emma Wilson',
  'Robert Taylor',
  'Lisa Ray'
];

function insertPilots() {
  return new Promise((resolve, reject) => {
    const stmt = db.prepare('INSERT INTO pilots(name) VALUES (?)');
    let remaining = pilots.length;
    pilots.forEach(name => {
      stmt.run(name, (err) => {
        if (err && !/UNIQUE/.test(String(err))) return reject(err);
        if (--remaining === 0) {
          stmt.finalize();
          resolve();
        }
      });
    });
  });
}

function insertFlights() {
  return new Promise((resolve, reject) => {
    // Get pilot ids
    db.all('SELECT id, name FROM pilots', (err, rows) => {
      if (err) return reject(err);
      const byName = Object.fromEntries(rows.map(r => [r.name, r.id]));
      const flights = [
        { start_time: '2023-06-15T08:30:00', duration_hours: 4.5, pilot: 'John Smith', location: 'New York' },
        { start_time: '2023-06-15T12:15:00', duration_hours: 3.25, pilot: 'Sarah Johnson', location: 'London' },
        { start_time: '2023-06-16T09:00:00', duration_hours: 5.75, pilot: 'Michael Brown', location: 'Tokyo' },
        { start_time: '2023-06-14T14:45:00', duration_hours: 2.5, pilot: 'Emma Wilson', location: 'Sydney' },
        { start_time: '2023-06-17T14:30:00', duration_hours: 4.25, pilot: 'John Smith', location: 'Dubai' },
        { start_time: '2023-06-18T09:15:00', duration_hours: 3.25, pilot: 'Lisa Ray', location: 'Paris' },
        { start_time: '2023-06-18T16:00:00', duration_hours: 7.5, pilot: 'Robert Taylor', location: 'Singapore' },
        { start_time: '2023-06-19T11:00:00', duration_hours: 2.75, pilot: 'Sarah Johnson', location: 'London' },
        { start_time: '2023-06-20T07:30:00', duration_hours: 6.0, pilot: 'Michael Brown', location: 'Tokyo' },
        { start_time: '2023-06-21T13:45:00', duration_hours: 3.5, pilot: 'Emma Wilson', location: 'Sydney' }
      ];

      const stmt = db.prepare('INSERT INTO flights(start_time, duration_hours, pilot_id, location) VALUES (?, ?, ?, ?)');
      let i = 0;
      function next() {
        if (i >= flights.length) return stmt.finalize(() => resolve());
        const f = flights[i++];
        const pid = byName[f.pilot];
        stmt.run([f.start_time, f.duration_hours, pid, f.location], (err) => {
          if (err) return reject(err);
          next();
        });
      }
      next();
    });
  });
}

async function seed() {
  await insertPilots();
  await insertFlights();
  console.log('Seeding done.');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
