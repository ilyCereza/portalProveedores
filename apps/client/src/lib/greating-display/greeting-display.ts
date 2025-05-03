import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common'; // Import CommonModule for *ngIf etc.
import { TrpcService } from '../../app/trpc.service'; // Adjust path if needed

@Component({
  selector: 'app-greeting-display', // The selector to use in HTML
  standalone: true,
  imports: [CommonModule], // Add CommonModule here
  templateUrl: './greeting-display.html',
  styleUrls: ['./greeting-display.css'],
})
export class GreetingDisplayComponent implements OnInit {
  private trpc = inject(TrpcService);
  greetingMessage: string | null = 'Loading greeting...';
  isLoading = true;
  hasError = false;

  ngOnInit(): void {
    this.fetchGreeting();
  }

  async fetchGreeting(name?: string) {
    this.isLoading = true;
    this.hasError = false;
    this.greetingMessage = 'Loading greeting...'; // Reset message

    try {
      // Call the tRPC procedure
      // Pass an input object or undefined if no name is provided
      const input = name ? { name: name } : undefined;
      this.greetingMessage = await this.trpc.client.getGreeting.query(input);
    } catch (error) {
      console.error('Error fetching greeting:', error);
      this.greetingMessage = 'Failed to load greeting.';
      this.hasError = true;
    } finally {
      this.isLoading = false;
    }
  }
}
