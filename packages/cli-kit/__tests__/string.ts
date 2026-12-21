import {string} from '../src/lib/string';

describe('string.replaceOrThrow', () => {
  it('replaces on match', () => {
    expect(string.replaceOrThrow('a = false', /(a = )false/, '$1true')).toBe(
      'a = true',
    );
  });

  it('throws default message on miss', () => {
    expect(() => string.replaceOrThrow('abc', /xyz/, '')).toThrow(
      'string does not contain value: /xyz/',
    );
  });

  it('throws custom message on miss', () => {
    expect(() => string.replaceOrThrow('abc', 'xyz', '', 'boom')).toThrow(
      'boom',
    );
  });

  it('treats string oldText literally', () => {
    expect(() => string.replaceOrThrow('axb', 'a.b', '', 'boom')).toThrow(
      'boom',
    );
    expect(() => string.replaceOrThrow('abc', 'foo(', '', 'boom')).toThrow(
      'boom',
    );
    expect(string.replaceOrThrow('x foo( y', 'foo(', 'bar')).toBe('x bar y');
  });

  it('inserts replacer fn result verbatim', () => {
    expect(
      string.replaceOrThrow(
        'a = x',
        /(a = )x/,
        (_, head: string) => `${head}$1$&`,
      ),
    ).toBe('a = $1$&');
  });
});
