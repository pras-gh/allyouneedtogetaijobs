// SQL problems, run on SQLite. Fields are explained in problems.mjs.
import { x, LABS, LEMUR, ACED_DA } from './sources.mjs';

export const SQL = [
{id:'sql-second-salary', t:'Second highest salary', d:'Easy', k:'sql', c:'SQL', r:['ana','aie','mle'], s:['SQL'], at:[['Hugging Face', LABS]],
q:x`Return the second highest different salary in the engineering department, in a column named \`salary\`. If there is no second one, return one row with \`NULL\`.`,
db:x`CREATE TABLE employees (id INTEGER, name TEXT, department TEXT, salary INTEGER);
INSERT INTO employees VALUES (1,'Asha','engineering',90),(2,'Bilal','engineering',120),(3,'Chen','engineering',120),(4,'Divya','engineering',100),(5,'Esra','sales',110);`,
db2:x`CREATE TABLE employees (id INTEGER, name TEXT, department TEXT, salary INTEGER);
INSERT INTO employees VALUES (1,'Asha','engineering',90),(2,'Bilal','engineering',90),(5,'Esra','sales',110);`,
start:'SELECT ', sol:x`SELECT MAX(salary) AS salary
FROM employees
WHERE department = 'engineering'
  AND salary < (SELECT MAX(salary) FROM employees WHERE department = 'engineering');`,
why:'`MAX` over no rows gives NULL, which covers the "no second salary" case for free. `LIMIT 1 OFFSET 1` without `DISTINCT` returns the top salary again when two people share it.',
hints:['The second highest is the highest of those below the top.','Do not forget the department inside the subquery too.'], big:'Two passes over the table'},

{id:'sql-above-manager', t:'Paid more than their manager', d:'Easy', k:'sql', c:'SQL', r:['ana','cons'], s:['SQL'], at:[],
q:x`List the names of employees who earn more than their manager, in a column named \`name\`. \`manager_id\` points to another row in the same table.`,
db:x`CREATE TABLE staff (id INTEGER, name TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO staff VALUES (1,'Meera',100,NULL),(2,'Noah',120,1),(3,'Omar',80,1),(4,'Priya',130,2),(5,'Quinn',120,2);`,
db2:x`CREATE TABLE staff (id INTEGER, name TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO staff VALUES (7,'Ann',10,NULL),(8,'Ben',10,7),(9,'Cy',11,7),(10,'Di',50,99);`,
start:'SELECT ', sol:x`SELECT e.name
FROM staff e
JOIN staff m ON m.id = e.manager_id
WHERE e.salary > m.salary;`,
why:'Join the table to itself: one copy is the employee, the other the manager. An inner join drops people without a manager, which is what you want here.',
hints:['Use the same table twice with two short names.'], big:'O(n) with an index on id'},

{id:'sql-latest-row', t:'Keep only the latest version', d:'Easy', k:'sql', c:'SQL', r:['ana','aie','fde'], s:['SQL','Data pipelines'], at:[['LinkedIn', LEMUR]],
q:x`The import job ran more than once, so some job posts appear several times. For each \`post_id\` return the newest row: \`post_id\`, \`title\` and \`updated_at\`. If two rows have the same time, keep the one with the higher \`row_id\`.`,
db:x`CREATE TABLE job_posts (row_id INTEGER, post_id INTEGER, title TEXT, updated_at TEXT);
INSERT INTO job_posts VALUES (1,10,'AI engineer','2026-11-01'),(2,10,'Senior AI engineer','2026-11-05'),(3,11,'Data analyst','2026-11-02'),(4,12,'ML engineer','2026-11-03'),(5,12,'ML engineer II','2026-11-03');`,
db2:x`CREATE TABLE job_posts (row_id INTEGER, post_id INTEGER, title TEXT, updated_at TEXT);
INSERT INTO job_posts VALUES (9,1,'old','2026-01-01'),(3,1,'new','2026-12-01'),(4,2,'x','2026-05-05'),(8,2,'y','2026-05-05'),(6,2,'z','2026-05-05');`,
start:'SELECT ', sol:x`WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY post_id ORDER BY updated_at DESC, row_id DESC) AS n
  FROM job_posts
)
SELECT post_id, title, updated_at FROM ranked WHERE n = 1;`,
why:'`ROW_NUMBER` with a full tie-break always leaves exactly one row per post. Grouping with `MAX(updated_at)` and joining back returns two rows when the times are equal.',
hints:['Number the rows inside each post, newest first.','You cannot use a window function in WHERE, so wrap it in a CTE.'], big:'O(n log n)'},

{id:'sql-heavy-callers', t:'Called three or more people', d:'Easy', k:'sql', c:'SQL', r:['ana','aipm'], s:['SQL','Metrics'], at:[['Meta', ACED_DA]],
q:x`How many users called three or more different people in the seven days up to and including \`2026-12-20\`? Return one number in a column named \`users\`.`,
db:x`CREATE TABLE calls (caller INTEGER, receiver INTEGER, called_on TEXT);
INSERT INTO calls VALUES (1,2,'2026-12-14'),(1,3,'2026-12-16'),(1,4,'2026-12-20'),(2,1,'2026-12-15'),(2,1,'2026-12-16'),(2,3,'2026-12-17'),(3,1,'2026-12-13'),(3,2,'2026-12-14'),(3,4,'2026-12-15');`,
db2:x`CREATE TABLE calls (caller INTEGER, receiver INTEGER, called_on TEXT);
INSERT INTO calls VALUES (1,2,'2026-12-21'),(1,3,'2026-12-16'),(1,4,'2026-12-20'),(2,1,'2026-12-14'),(2,5,'2026-12-14'),(2,3,'2026-12-14'),(2,4,'2026-12-20'),(6,7,'2026-12-18'),(6,8,'2026-12-18'),(6,9,'2026-12-18');`,
start:'SELECT ', sol:x`SELECT COUNT(*) AS users
FROM (
  SELECT caller
  FROM calls
  WHERE called_on BETWEEN '2026-12-14' AND '2026-12-20'
  GROUP BY caller
  HAVING COUNT(DISTINCT receiver) >= 3
);`,
why:'Two traps: count different people, not calls, and seven days including the last one start on the 14th, not the 13th.',
hints:['First list the users who qualify, then count that list.','`HAVING` filters groups. `COUNT(DISTINCT ...)` ignores repeat calls.'], big:'O(n)'},

{id:'sql-ctr', t:'Click-through rate per ad', d:'Easy', k:'sql', c:'SQL', r:['ana','aipm'], s:['SQL','Analytics','Metrics'], at:[['Facebook', LEMUR]],
q:x`For each ad, return \`ad_id\` and \`ctr\`: clicks divided by impressions, as a percentage rounded to 2 decimals. Include ads with no clicks (0.0) and leave out ads with no impressions.`,
db:x`CREATE TABLE events (ad_id INTEGER, type TEXT);
INSERT INTO events VALUES (1,'impression'),(1,'impression'),(1,'impression'),(1,'click'),(2,'impression'),(3,'click');`,
db2:x`CREATE TABLE events (ad_id INTEGER, type TEXT);
INSERT INTO events VALUES (5,'impression'),(5,'click'),(6,'impression'),(6,'impression'),(6,'impression'),(6,'click'),(6,'click'),(7,'impression'),(7,'impression'),(7,'impression'),(7,'impression'),(7,'impression'),(7,'impression'),(7,'impression'),(7,'click');`,
start:'SELECT ', sol:x`SELECT ad_id,
       ROUND(100.0 * SUM(type = 'click') / SUM(type = 'impression'), 2) AS ctr
FROM events
GROUP BY ad_id
HAVING SUM(type = 'impression') > 0;`,
why:'Write `100.0`, not `100`. Integer division would cut off the decimals. In other databases use `SUM(CASE WHEN type = \'click\' THEN 1 ELSE 0 END)`.',
hints:['Count clicks and impressions in the same GROUP BY.','Make one side of the division a decimal number.'], big:'O(n)'},

{id:'sql-top-three', t:'Top three salaries in each department', d:'Medium', k:'sql', c:'SQL', r:['ana','mle'], s:['SQL'], at:[['Tesla', ACED_DA]],
q:x`Return \`department\`, \`name\` and \`salary\` for everyone whose salary is one of the three highest different salaries in their department. Sort by department, then salary from high to low, then name.`, ord:true,
db:x`CREATE TABLE employees (name TEXT, department TEXT, salary INTEGER);
INSERT INTO employees VALUES ('Ana','AI',200),('Bo','AI',180),('Cat','AI',180),('Dev','AI',150),('Eli','AI',120),('Fay','Ops',90),('Gus','Ops',80);`,
db2:x`CREATE TABLE employees (name TEXT, department TEXT, salary INTEGER);
INSERT INTO employees VALUES ('Z','X',5),('Y','X',5),('W','X',5),('V','X',4),('U','X',3),('T','X',2),('S','Q',1);`,
start:'SELECT ', sol:x`WITH ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS place
  FROM employees
)
SELECT department, name, salary
FROM ranked
WHERE place <= 3
ORDER BY department, salary DESC, name;`,
why:'`DENSE_RANK` leaves no gaps after a tie, which is what "three highest different salaries" means. `RANK` would jump from 2 to 4 and `ROW_NUMBER` would cut people with the same pay.',
hints:['You need a rank inside each department.','Which of ROW_NUMBER, RANK and DENSE_RANK treats ties the way the question asks?'], big:'O(n log n)'},

{id:'sql-third-order', t:'Every user\'s third order', d:'Medium', k:'sql', c:'SQL', r:['ana'], s:['SQL','Analytics'], at:[['Uber', LEMUR]],
q:x`Return \`user_id\`, \`amount\` and \`ordered_at\` of each user's third order, by time. Users with fewer than three orders do not appear. No user has two orders at the same time.`,
db:x`CREATE TABLE orders (user_id INTEGER, amount REAL, ordered_at TEXT);
INSERT INTO orders VALUES (1,20,'2026-10-03'),(1,15,'2026-10-01'),(1,40,'2026-10-09'),(1,5,'2026-10-20'),(2,99,'2026-10-02'),(2,10,'2026-10-05');`,
db2:x`CREATE TABLE orders (user_id INTEGER, amount REAL, ordered_at TEXT);
INSERT INTO orders VALUES (4,1,'2026-01-01'),(4,2,'2026-01-02'),(4,3,'2025-12-31'),(8,7,'2026-02-03'),(8,8,'2026-02-02'),(8,9,'2026-02-01');`,
start:'SELECT ', sol:x`WITH numbered AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY ordered_at) AS n
  FROM orders
)
SELECT user_id, amount, ordered_at FROM numbered WHERE n = 3;`,
why:'Once you number the rows per user, any "nth event" question is a filter. The same shape answers first purchase, second purchase and time to third order.',
hints:['Number each user\'s orders by time.'], big:'O(n log n)'},

{id:'sql-rolling-average', t:'Seven-day rolling average', d:'Medium', k:'sql', c:'SQL', r:['ana','aipm'], s:['SQL','Dashboards','Analytics'], at:[['Twitter', LEMUR]],
q:x`Return \`day\` and \`avg_7d\`: the average of daily active users over that day and the six calendar days before it, rounded to 1 decimal. Some days are missing from the table. Average only the days that exist, but do not reach back further than six days. Sort by day.`, ord:true,
db:x`CREATE TABLE activity (day TEXT, users INTEGER);
INSERT INTO activity VALUES ('2026-12-01',100),('2026-12-02',200),('2026-12-03',300),('2026-12-08',400),('2026-12-09',100);`,
db2:x`CREATE TABLE activity (day TEXT, users INTEGER);
INSERT INTO activity VALUES ('2026-02-26',10),('2026-02-27',20),('2026-02-28',30),('2026-03-01',40),('2026-03-02',50),('2026-03-03',60),('2026-03-04',70),('2026-03-05',80),('2026-03-20',5);`,
start:'SELECT ', sol:x`SELECT a.day, ROUND(AVG(b.users), 1) AS avg_7d
FROM activity a
JOIN activity b ON b.day BETWEEN date(a.day, '-6 days') AND a.day
GROUP BY a.day
ORDER BY a.day;`,
why:'`ROWS BETWEEN 6 PRECEDING` counts rows, not days, so a gap in the data quietly pulls in older days. Joining on a date range is right even with gaps. Asking "can days be missing?" is what the interviewer hopes to hear.',
hints:['What does "6 rows before" return when days are missing?','Join the table to itself on a range of dates.','In SQLite, `date(day, \'-6 days\')` moves a date back.'], big:'O(n · 7) with an index on day'},

{id:'sql-funnel', t:'Signup to paid funnel', d:'Medium', k:'sql', c:'SQL', r:['ana','aipm','cons'], s:['SQL','Analytics','Metrics'], at:[['TikTok', LEMUR]],
q:x`Count how many users reached each step: \`signup\`, then \`first_prompt\`, then \`paid\`. A step counts only if it happened at or after the first time the user reached the step before.

Return one row with the columns \`signups\`, \`prompted\` and \`paid\`.`,
db:x`CREATE TABLE events (user_id INTEGER, name TEXT, at TEXT);
INSERT INTO events VALUES (1,'signup','2026-11-01'),(1,'first_prompt','2026-11-02'),(1,'paid','2026-11-05'),(2,'signup','2026-11-01'),(2,'first_prompt','2026-11-01'),(3,'signup','2026-11-03'),(3,'paid','2026-11-04'),(4,'first_prompt','2026-11-01');`,
db2:x`CREATE TABLE events (user_id INTEGER, name TEXT, at TEXT);
INSERT INTO events VALUES (1,'signup','2026-11-05'),(1,'first_prompt','2026-11-02'),(1,'first_prompt','2026-11-06'),(1,'paid','2026-11-05'),(2,'signup','2026-11-01'),(2,'first_prompt','2026-11-02'),(2,'paid','2026-11-01'),(2,'paid','2026-11-09'),(2,'paid','2026-11-10');`,
start:'SELECT ', sol:x`WITH s AS (
  SELECT user_id, MIN(at) AS at FROM events WHERE name = 'signup' GROUP BY user_id
), p AS (
  SELECT e.user_id, MIN(e.at) AS at
  FROM events e JOIN s ON s.user_id = e.user_id AND e.at >= s.at
  WHERE e.name = 'first_prompt' GROUP BY e.user_id
), b AS (
  SELECT DISTINCT e.user_id
  FROM events e JOIN p ON p.user_id = e.user_id AND e.at >= p.at
  WHERE e.name = 'paid'
)
SELECT (SELECT COUNT(*) FROM s) AS signups,
       (SELECT COUNT(*) FROM p) AS prompted,
       (SELECT COUNT(*) FROM b) AS paid;`,
why:'Build one step on top of the other, each with the first valid time. Counting each event on its own would let a user "pay" without ever trying the product, and the funnel would stop making sense.',
hints:['Write one CTE per step.','Each step joins to the step before it and checks the time.','Take the first time that is valid, not the first time overall.'], big:'O(n)'},

{id:'sql-prompt-versions', t:'Which prompt version is better?', d:'Medium', k:'sql', c:'Evals and metrics', r:['aie','aipm','ana','fde'], s:['SQL','Evals','Metrics'], at:[],
q:x`\`runs\` holds eval results for two versions of a prompt on the same test cases. For each \`category\`, return

- \`category\`
- \`v1\` and \`v2\`: the pass rate of each version as a percentage, rounded to 1 decimal
- \`broken\`: how many cases passed on v1 and fail on v2

Use only cases that were run on both versions. Sort by \`broken\` from high to low, then category.`, ord:true,
db:x`CREATE TABLE runs (case_id INTEGER, category TEXT, version TEXT, passed INTEGER);
INSERT INTO runs VALUES (1,'refunds','v1',1),(1,'refunds','v2',0),(2,'refunds','v1',0),(2,'refunds','v2',1),(3,'refunds','v1',1),(3,'refunds','v2',1),(4,'shipping','v1',0),(4,'shipping','v2',1),(5,'shipping','v1',1);`,
db2:x`CREATE TABLE runs (case_id INTEGER, category TEXT, version TEXT, passed INTEGER);
INSERT INTO runs VALUES (1,'b','v1',1),(1,'b','v2',0),(2,'a','v1',1),(2,'a','v2',0),(3,'c','v1',1),(3,'c','v2',0),(4,'c','v1',1),(4,'c','v2',0),(5,'d','v2',1),(6,'c','v1',0),(6,'c','v2',1);`,
start:'SELECT ', sol:x`SELECT a.category,
       ROUND(100.0 * AVG(a.passed), 1) AS v1,
       ROUND(100.0 * AVG(b.passed), 1) AS v2,
       SUM(a.passed = 1 AND b.passed = 0) AS broken
FROM runs a
JOIN runs b ON b.case_id = a.case_id AND b.version = 'v2'
WHERE a.version = 'v1'
GROUP BY a.category
ORDER BY broken DESC, a.category;`,
why:'Joining v1 to v2 case by case shows what the averages hide. A version can have the same pass rate and still break cases that used to work, and those are the ones users notice.',
hints:['Join the table to itself on the case id.','One side is v1, the other v2.','`AVG` of a 0 or 1 column is a rate.'], big:'O(n)'},

{id:'sql-retention', t:'Monthly active user retention', d:'Hard', k:'sql', c:'SQL', r:['ana','aipm'], s:['SQL','Analytics','Metrics'], at:[['Facebook', LEMUR]],
q:x`For each month in the table, return

- \`month\` as \`YYYY-MM\`
- \`active\`: how many different users did something in that month
- \`retained\`: how many of them were also active in the calendar month just before
- \`rate\`: \`retained\` as a percentage of the previous month's active users, rounded to 1 decimal. \`NULL\` if nobody was active in the previous month.

Sort by month.`, ord:true,
db:x`CREATE TABLE actions (user_id INTEGER, done_on TEXT);
INSERT INTO actions VALUES (1,'2026-08-03'),(2,'2026-08-09'),(3,'2026-08-30'),(1,'2026-09-01'),(1,'2026-09-15'),(3,'2026-09-20'),(4,'2026-09-21'),(4,'2026-11-02'),(1,'2026-11-05');`,
db2:x`CREATE TABLE actions (user_id INTEGER, done_on TEXT);
INSERT INTO actions VALUES (1,'2025-12-31'),(2,'2025-12-01'),(1,'2026-01-31'),(2,'2026-02-28'),(1,'2026-02-01'),(1,'2026-03-31'),(1,'2026-03-30');`,
start:'SELECT ', sol:x`WITH m AS (
  SELECT DISTINCT user_id, strftime('%Y-%m-01', done_on) AS month FROM actions
), size AS (
  SELECT month, COUNT(*) AS active FROM m GROUP BY month
)
SELECT strftime('%Y-%m', cur.month) AS month,
       COUNT(*) AS active,
       COUNT(prev.user_id) AS retained,
       ROUND(100.0 * COUNT(prev.user_id) / earlier.active, 1) AS rate
FROM m cur
LEFT JOIN m prev ON prev.user_id = cur.user_id AND prev.month = date(cur.month, '-1 month')
LEFT JOIN size earlier ON earlier.month = date(cur.month, '-1 month')
GROUP BY cur.month
ORDER BY cur.month;`,
why:'First cut the data down to one row per user and month. Then a left join to the month before tells you who came back. Using `LAG` over the months that exist would wrongly compare November with September when October is empty.',
hints:['Start with one row per user per month.','Join that table to itself, one month apart, with a LEFT JOIN.','Turn months into real dates so you can subtract a month across a new year.'], big:'O(n log n)'},

{id:'sql-streaks', t:'Longest daily streak', d:'Hard', k:'sql', c:'SQL', r:['ana'], s:['SQL','Analytics'], at:[['Intuit', LEMUR],['Snowflake', LEMUR]],
q:x`For each user, return \`user_id\` and \`streak\`: the largest number of days in a row on which they practised. Several sessions on one day count once.`,
db:x`CREATE TABLE sessions (user_id INTEGER, day TEXT);
INSERT INTO sessions VALUES (1,'2026-12-01'),(1,'2026-12-02'),(1,'2026-12-02'),(1,'2026-12-03'),(1,'2026-12-07'),(2,'2026-12-05'),(2,'2026-12-09');`,
db2:x`CREATE TABLE sessions (user_id INTEGER, day TEXT);
INSERT INTO sessions VALUES (1,'2026-02-27'),(1,'2026-02-28'),(1,'2026-03-01'),(1,'2026-03-02'),(1,'2026-03-10'),(1,'2026-03-11'),(3,'2025-12-31'),(3,'2026-01-01'),(3,'2026-01-01');`,
start:'SELECT ', sol:x`WITH days AS (
  SELECT DISTINCT user_id, day FROM sessions
), runs AS (
  SELECT user_id,
         julianday(day) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS run
  FROM days
), lengths AS (
  SELECT user_id, COUNT(*) AS n FROM runs GROUP BY user_id, run
)
SELECT user_id, MAX(n) AS streak FROM lengths GROUP BY user_id;`,
why:'This pattern is called gaps and islands. In an unbroken run, the date and the row number both go up by one, so their difference stays the same. That difference is a ready-made group id.',
hints:['Remove double days first.','Number each user\'s days in order. What happens to (date − number) during a streak?','Group by that difference and count.'], big:'O(n log n)'},

{id:'sql-double-charge', t:'Customers charged twice', d:'Hard', k:'sql', c:'SQL', r:['ana','fde','aie'], s:['SQL','Fraud detection'], at:[['Stripe', LEMUR]],
q:x`A payment is a repeat if the same card was charged the same amount by the same merchant 10 minutes or less before, counting from the payment just before it in that group.

Return \`merchant\` and \`repeats\` for merchants with at least one repeat, sorted by \`repeats\` from high to low, then merchant.`, ord:true,
db:x`CREATE TABLE payments (id INTEGER, merchant TEXT, card TEXT, amount INTEGER, paid_at TEXT);
INSERT INTO payments VALUES (1,'chai','c1',50,'2026-12-01 10:00:00'),(2,'chai','c1',50,'2026-12-01 10:08:00'),(3,'chai','c1',50,'2026-12-01 10:18:00'),(4,'chai','c1',70,'2026-12-01 10:19:00'),(5,'books','c1',50,'2026-12-01 10:01:00'),(6,'books','c2',30,'2026-12-01 11:00:00'),(7,'books','c2',30,'2026-12-01 11:11:00');`,
db2:x`CREATE TABLE payments (id INTEGER, merchant TEXT, card TEXT, amount INTEGER, paid_at TEXT);
INSERT INTO payments VALUES (1,'m1','a',5,'2026-12-31 23:55:00'),(2,'m1','a',5,'2027-01-01 00:05:00'),(3,'m2','a',5,'2026-12-31 23:56:00'),(4,'m2','b',5,'2026-12-31 23:57:00'),(5,'m0','z',1,'2026-01-01 00:00:00'),(6,'m0','z',1,'2026-01-01 00:00:00'),(7,'m3','q',9,'2026-01-01 00:00:00'),(8,'m3','q',9,'2026-01-01 00:10:01');`,
start:'SELECT ', sol:x`WITH steps AS (
  SELECT merchant,
         strftime('%s', paid_at) - strftime('%s',
           LAG(paid_at) OVER (PARTITION BY merchant, card, amount ORDER BY paid_at, id)) AS gap
  FROM payments
)
SELECT merchant, COUNT(*) AS repeats
FROM steps
WHERE gap <= 600
GROUP BY merchant
ORDER BY repeats DESC, merchant;`,
why:'`LAG` puts the payment before on the same row, so you compare neighbours without a costly self-join. The first payment in a group has a NULL gap, and NULL never passes the filter. Working in whole seconds avoids rounding trouble at exactly 10 minutes.',
hints:['What makes two payments "the same"? Those columns go in PARTITION BY.','`LAG(paid_at)` gives the time of the payment before.','Convert to seconds with `strftime(\'%s\', ...)`.'], big:'O(n log n)'}
];
