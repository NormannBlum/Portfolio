import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

const MAIL_ENDPOINT = 'https://normann-blum.de/sendMail.php';

/** Stops waiting for the server after this time, in milliseconds. */
const SEND_TIMEOUT = 20_000;

const EMPTY_FORM = {
  name: '',
  email: '',
  message: '',
  privacy: false,
  /** Honeypot field. It is hidden from people, so only bots fill it in. */
  website: '',
};

type SendStatus = 'idle' | 'sending' | 'success' | 'error';

/**
 * `ContactComponent` displays the contact form and sends it to the mail endpoint.
 */
@Component({
    selector: 'app-contact',
    imports: [FormsModule, RouterLink, TranslatePipe],
    templateUrl: './contact.component.html',
    styleUrl: './contact.component.scss'
})
export class ContactComponent {
  private http = inject(HttpClient);

  protected contactData = { ...EMPTY_FORM };

  protected readonly status = signal<SendStatus>('idle');

  /**
   * Sends the form. If something is missing, it shows all errors and moves the
   * focus to the first field that needs attention.
   *
   * @param form The Angular form with the validation state.
   * @param formElement The form in the page.
   */
  protected async onSubmit(form: NgForm, formElement: HTMLFormElement) {
    if (this.status() === 'sending') return;

    if (form.invalid) {
      form.control.markAllAsTouched();
      formElement.querySelector<HTMLElement>('.ng-invalid')?.focus();
      return;
    }

    this.status.set('sending');
    try {
      await this.send();
      form.resetForm({ ...EMPTY_FORM });
      this.status.set('success');
    } catch (error) {
      console.error(error);
      this.status.set('error');
    }
  }

  /** Hides an old success or error message as soon as the visitor types again. */
  protected clearStatus() {
    if (this.status() !== 'sending') this.status.set('idle');
  }

  /**
   * `text/plain` keeps the request a "simple" CORS request without a preflight.
   * The endpoint answers with plain text.
   */
  private send() {
    return firstValueFrom(
      this.http.post(MAIL_ENDPOINT, JSON.stringify(this.contactData), {
        headers: { 'Content-Type': 'text/plain' },
        responseType: 'text',
        timeout: SEND_TIMEOUT,
      })
    );
  }
}
