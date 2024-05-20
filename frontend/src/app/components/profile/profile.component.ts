import { Component, OnInit } from '@angular/core';
import { Form, FormBuilder, FormGroup } from '@angular/forms';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.accountForm = this.fb.group({
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    });

    this.getUser();

    this.accountForm.patchValue({
      id: this.user.id,
      username: this.user.username,
      email: this.user.email,
      password: this.user.password,
      confirmPassword: this.user.confirmPassword,
      profilePicture: this.user.profilePicture,
    });
  }

  ngOnInit(): void {
    this.selectOption(this.options[0]);
  }

  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  accountForm: FormGroup;

  options: string[] = ['Account', 'Statistics', 'Option 3'];

  selectedOption: string = this.options[0];

  getUser() {
    this.authService.getUser().subscribe((user) => {
      this.user = user;
      this.getProfilePicture();
    });
  }

  selectOption(option: string) {
    this.selectedOption = option;
  }

  updateAccount() {
    // Update account
  }

  getProfilePicture() {
    this.user.profilePicture = this.authService.getProfilePictureUrl(
      this.user.id
    );
    console.log('this.user.profilePicture: ', this.user.profilePicture);
  }
}
