import { StudentRepository } from '../repositories/studentRepository';
import { logActivity, ACTIVITY_TYPES } from './adminActivityService';

function logFailed(err) {
  console.error('[adminActivityService] logActivity failed:', err);
}

export function getStudents() {
  return StudentRepository.getAll();
}

export function getStudentById(id) {
  return StudentRepository.getById(id);
}

export function getTuitionRequests(studentId) {
  return StudentRepository.getTuitionRequests(studentId);
}

export function getApplications(studentId) {
  return StudentRepository.getApplications(studentId);
}

export function getAccountHistory(studentId) {
  return StudentRepository.getAccountHistory(studentId);
}

export async function updateStudent(id, fields, studentName) {
  await StudentRepository.updateStudent(id, fields);
  logActivity(ACTIVITY_TYPES.STUDENT_UPDATED, `Student "${studentName || id}" profile updated`, {
    entityType: 'student',
    entityId: id,
    entityName: studentName ?? null,
  }).catch(logFailed);
}

export async function deactivateStudent(id, reason, studentName) {
  await StudentRepository.deactivateStudent(id, reason);
  logActivity(ACTIVITY_TYPES.STUDENT_DEACTIVATED, `Student "${studentName || id}" deactivated`, {
    entityType: 'student',
    entityId: id,
    entityName: studentName ?? null,
  }).catch(logFailed);
}

export async function reactivateStudent(id, studentName) {
  await StudentRepository.reactivateStudent(id);
  logActivity(ACTIVITY_TYPES.STUDENT_REACTIVATED, `Student "${studentName || id}" reactivated`, {
    entityType: 'student',
    entityId: id,
    entityName: studentName ?? null,
  }).catch(logFailed);
}
