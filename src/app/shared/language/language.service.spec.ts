/// <reference types="jasmine" />

import { TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;
  let translate: TranslateService;

  beforeEach(() => {
    localStorage.removeItem('language');
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    service = TestBed.inject(LanguageService);
    translate = TestBed.inject(TranslateService);
  });

  afterEach(() => localStorage.removeItem('language'));

  it('starts in German and stores nothing on its own', () => {
    service.init();

    expect(translate.currentLang).toBe('de');
    expect(document.documentElement.lang).toBe('de');
    expect(localStorage.getItem('language')).toBeNull();
  });

  it('remembers the selected language', () => {
    service.init();
    service.select('en');

    expect(service.current()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('language')).toBe('en');
  });

  it('starts with the remembered language', () => {
    localStorage.setItem('language', 'en');
    service.init();

    expect(translate.currentLang).toBe('en');
  });

  it('ignores unknown stored values', () => {
    localStorage.setItem('language', 'fr');
    service.init();

    expect(translate.currentLang).toBe('de');
  });

  it('still switches the language when storage is blocked', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('blocked');
    spyOn(Storage.prototype, 'setItem').and.throwError('blocked');

    service.init();
    service.select('en');

    expect(translate.currentLang).toBe('en');
  });
});
