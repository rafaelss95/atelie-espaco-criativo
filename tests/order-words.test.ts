import { expect, test } from 'vitest';
import { properName, schoolClassName } from '#source/order-words';

test('each word of a name starts with a capital letter', () => {
  expect(properName('rafael')).toBe('Rafael');
  expect(properName('élida ângela')).toBe('Élida Ângela');
  expect(properName("ana-clara d'ávila")).toBe("Ana-Clara D'Ávila");
  expect(properName('joana d\u2019arc')).toBe('Joana D\u2019Arc');
});

test('a school takes the capital letters of a name', () => {
  expect(properName('colégio nossa senhora de lourdes')).toBe('Colégio Nossa Senhora de Lourdes');
  expect(properName('escola 2 de julho')).toBe('Escola 2 de Julho');
  expect(properName('EMEF Santa Rita')).toBe('EMEF Santa Rita');
});

test('the short words inside a name stay small', () => {
  expect(properName('maria da silva e souza dos santos')).toBe('Maria da Silva e Souza dos Santos');
  expect(properName('joão e')).toBe('João E');
  expect(properName('de lima')).toBe('De Lima');
});

test('a capital letter of the order never becomes small', () => {
  expect(properName('RAFAEL Da Silva')).toBe('RAFAEL Da Silva');
  expect(properName('McGregor')).toBe('McGregor');
  expect(schoolClassName('TURMA B')).toBe('TURMA B');
});

test('the spaces around and between the words shrink', () => {
  expect(properName('  ana   clara ')).toBe('Ana Clara');
  expect(schoolClassName('  jardim   b ')).toBe('Jardim B');
});

test('an empty order has no words', () => {
  expect(properName(' ')).toBe('');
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
