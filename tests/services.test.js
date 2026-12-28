// Gerçek sunucuya bağlanmadan servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { API_URL, ApiError } from '../src/api.js';
import { getDashboardSummary } from '../src/services/dashboard.service.js';
import {
  createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom,
} from '../src/services/catalog.service.js';
import {
  addSessionMember, createSession, deleteSession, deleteSessionMember, getSessionById, getSessionMembers, getSessions,
  getTodaySessions, updateSession,
} from '../src/services/session.service.js';
import {
  createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee,
} from '../src/services/trainer.service.js';
import {
  createMember, getMemberById, getMemberDue, getMemberLessons, getMemberMonthlyFee, getMembers,
  deleteMember, deleteMemberLesson, updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee,
} from '../src/services/member.service.js';
import { createDue, deleteDue, getDues, updateDueStatus } from '../src/services/due.service.js';
import { collectionCsvUrl, getCollectionReport } from '../src/services/report.service.js';

const sessionValues = { date: '2026-12-17', time: '19:30', lessonTypeId: '2', roomId: '3', trainerId: '4' };
const sessionBody = { date: '2026-12-17', time: '19.30', lessonTypeId: 2, roomId: 3, trainerId: 4 };

const cases = [
  ['dashboard summary', () => getDashboardSummary(), '/api/dashboard/getDashboardSummary'],
  ['rooms', () => getRooms(), '/api/rooms/getRooms'],
  ['lesson types', () => getLessonTypes(), '/api/lesson-types/getLessonTypes'],
  ['room creation', () => createRoom('  Denge Salonu '), '/api/rooms/createRoom', 'POST', { name: 'Denge Salonu' }],
  ['room update', () => updateRoom(4, 'Salon 4'), '/api/rooms/updateRoom/4', 'PUT', { name: 'Salon 4' }],
  ['room delete', () => deleteRoom(4), '/api/rooms/deleteRoom/4', 'DELETE'],
  ['lesson type creation', () => createLessonType('Hip Hop'), '/api/lesson-types/createLessonType', 'POST', { name: 'Hip Hop' }],
  ['lesson type update', () => updateLessonType(4, 'Yin Yoga'), '/api/lesson-types/updateLessonType/4', 'PUT', { name: 'Yin Yoga' }],
  ['lesson type delete', () => deleteLessonType(4), '/api/lesson-types/deleteLessonType/4', 'DELETE'],
  ['trainer creation', () => createTrainer(' Mert ', '575.5'), '/api/trainers/createTrainer', 'POST', { name: 'Mert', hourlyFee: 575.5 }],
  ['trainer update', () => updateTrainer(5, 'Mert Hoca'), '/api/trainers/updateTrainer/5', 'PUT', { name: 'Mert Hoca' }],
  ['trainer delete', () => deleteTrainer(5), '/api/trainers/deleteTrainer/5', 'DELETE'],
  ['trainers', () => getTrainers(), '/api/trainers/getTrainers'],
  ['trainer fee', () => getTrainerFee(2), '/api/trainers/getTrainerFee/2'],
  ['trainer fee update', () => updateTrainerFee(2, '400.25'), '/api/trainers/updateTrainerFee/2', 'PUT', { hourlyFee: 400.25 }],
  ['today’s sessions', () => getTodaySessions(), '/api/sessions/getTodaySessions'],
  ['all sessions', () => getSessions({ date: '', roomId: '' }), '/api/sessions/getSessions'],
  ['filtered sessions', () => getSessions({ date: '2026-12-17', roomId: 3 }), '/api/sessions/getSessions?date=2026-12-17&roomId=3'],
  ['session members', () => getSessionMembers(3), '/api/sessions/getSessionMembers/3'],
  ['session member add', () => addSessionMember(3, '5'), '/api/sessions/addSessionMember/3', 'POST', { memberId: 5 }],
  ['session member delete', () => deleteSessionMember(3, 5), '/api/sessions/deleteSessionMember/3/5', 'DELETE'],
  ['session detail', () => getSessionById(3), '/api/sessions/getSessionById/3'],
  ['session creation', () => createSession(sessionValues), '/api/sessions/createSession', 'POST', sessionBody],
  ['session update', () => updateSession(3, sessionValues), '/api/sessions/updateSession/3', 'PUT', sessionBody],
  ['members', () => getMembers(), '/api/members/getMembers'],
  ['member detail', () => getMemberById(1), '/api/members/getMemberById/1'],
  ['member creation', () => createMember('  Ada Yılmaz  '), '/api/members/createMember', 'POST', { name: 'Ada Yılmaz' }],
  ['member update', () => updateMember(1, '  Ada Yılmaz  '), '/api/members/updateMember/1', 'PUT', { name: 'Ada Yılmaz' }],
  ['member delete', () => deleteMember(7), '/api/members/deleteMember/7', 'DELETE'],
  ['session delete', () => deleteSession(3), '/api/sessions/deleteSession/3', 'DELETE'],
  ['member lesson delete', () => deleteMemberLesson(4, 2), '/api/members/deleteMemberLesson/4/2', 'DELETE'],
  ['all dues', () => getDues(), '/api/dues/getDues'],
  ['filtered dues', () => getDues({ period: '2026-12', status: 'pending' }), '/api/dues/getDues?period=2026-12&status=pending'],
  ['due creation', () => createDue({ memberId: '3', period: '2026-12', amount: '1000', isPaid: false }), '/api/dues/createDue', 'POST', { memberId: 3, period: '2026-12', amount: 1000, isPaid: false }],
  ['due status update', () => updateDueStatus(3, '2026-12', true), '/api/dues/updateDueStatus/3/2026-12', 'PUT', { isPaid: true }],
  ['due delete', () => deleteDue(3, '2026-12'), '/api/dues/deleteDue/3/2026-12', 'DELETE'],
  ['collection report', () => getCollectionReport('2026-12-21'), '/api/reports/getCollectionReport?date=2026-12-21'],
  ['member lessons', () => getMemberLessons(1), '/api/members/getMemberLessons/1'],
  ['empty member lessons update', () => updateMemberLessons(1, []), '/api/members/updateMemberLessons/1', 'PUT', { lessonTypeIds: [] }],
  ['member monthly fee', () => getMemberMonthlyFee(1), '/api/members/getMemberMonthlyFee/1'],
  ['member monthly fee update', () => updateMemberMonthlyFee(1, '1200.5'), '/api/members/updateMemberMonthlyFee/1', 'PUT', { monthlyFee: 1200.5 }],
  ['member period due', () => getMemberDue(1, '2026-12'), '/api/members/getMemberDue/1/2026-12'],
  ['unpaid member period due update', () => updateMemberDue(1, '2026-12', { amount: '1200.5', isPaid: false }), '/api/members/updateMemberDue/1/2026-12', 'PUT', { amount: 1200.5, isPaid: false }],
];

for (const [name, call, path, method = 'GET', body] of cases) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () => Response.json({ id: 42 }));
    assert.deepEqual(await call(), { id: 42 });
    assert.equal(transport.mock.callCount(), 1);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, method);
    assert.deepEqual(options.body === undefined ? undefined : JSON.parse(options.body), body);
  });
}

test('read signals are forwarded to the shared transport', async ({ mock }) => {
  let signal;
  mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal;
    return Response.json([]);
  });
  const controller = new AbortController();
  await getMembers({ signal: controller.signal });
  assert.equal(signal.aborted, false);
  controller.abort();
  assert.equal(signal.aborted, true);
});

test('service errors preserve transport messages and validation details', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Geçersiz istek', errors: { name: ['Ad zorunludur.'] } }, { status: 400 }),
  );
  await assert.rejects(createMember(''), (error) =>
    error instanceof ApiError && error.status === 400 && error.details[0] === 'Ad zorunludur.',
  );
});

test('page and hook files do not own API endpoints or make requests directly', () => {
  for (const directory of ['pages', 'hooks']) {
    const url = new URL(`../src/${directory}/`, import.meta.url);
    for (const name of readdirSync(url)) {
      const source = readFileSync(new URL(name, url), 'utf8');
      assert.doesNotMatch(source, /\/api\/|\brequest\s*\(|\bfetch\s*\(/, name);
    }
  }
});

test('CSV download link points to the export endpoint', () => {
  assert.equal(collectionCsvUrl('2026-12-21'), `${API_URL}/api/reports/exportCollectionCsv?date=2026-12-21`);
});
