import { expect, test } from 'vitest';
import { childName, schoolClassName } from '#source/order-words';

test('each word of a name starts with a capital letter', () => {
  expect(childName('rafael')).toBe('Rafael');
  expect(childName('élida ângela')).toBe('Élida Ângela');
  expect(childName("ana-clara d'ávila")).toBe("Ana-Clara D'Ávila");
  expect(childName('joana d\u2019arc')).toBe('Joana D\u2019Arc');
});

test('the short words inside a name stay small', () => {
  expect(childName('maria da silva e souza dos santos')).toBe('Maria da Silva e Souza dos Santos');
  expect(childName('joão e')).toBe('João E');
  expect(childName('de lima')).toBe('De Lima');
});

test('a capital letter of the order never becomes small', () => {
  expect(childName('RAFAEL Da Silva')).toBe('RAFAEL Da Silva');
  expect(childName('McGregor')).toBe('McGregor');
  expect(schoolClassName('TURMA B')).toBe('TURMA B');
});

test('the spaces around and between the words shrink', () => {
  expect(childName('  ana   clara ')).toBe('Ana Clara');
  expect(schoolClassName('  jardim   b ')).toBe('Jardim B');
});

test('an empty order has no words', () => {
  expect(childName(' ')).toBe('');
  expect(schoolClassName('')).toBe('');
});

test('the letter of a class is a capital letter', () => {
  expect(schoolClassName('a1')).toBe('A1');
  expect(schoolClassName('2b')).toBe('2B');
  expect(schoolClassName('3a')).toBe('3A');
  expect(schoolClassName('3ºa')).toBe('3ºA');
  expect(schoolClassName('2ª série b')).toBe('2ª série B');
  expect(schoolClassName('6º ano a manhã')).toBe('6º ano A manhã');
});

test('a class starts with a capital letter and keeps its other words', () => {
  expect(schoolClassName('jardim')).toBe('Jardim');
  expect(schoolClassName('educação infantil')).toBe('Educação infantil');
});

test('the roman number of a class is in capital letters', () => {
  expect(schoolClassName('maternal ii')).toBe('Maternal II');
  expect(schoolClassName('jardim iv b')).toBe('Jardim IV B');
});

test('a small letter that is not the one of a class stays small', () => {
  expect(schoolClassName('1o ano')).toBe('1o ano');
  expect(schoolClassName('3a série b')).toBe('3a série B');
  expect(schoolClassName('1º e 2º ano')).toBe('1º e 2º ano');
});
