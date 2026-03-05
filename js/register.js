/**
 * register.js
 * Handles registration form via jQuery AJAX only (no form submission).
 * Validates input client-side, then POSTs to php/register.php.
 */

$(document).ready(function () {

  /* ── Password visibility toggle ─────────────────────────── */
  $(document).on('click', '.toggle-pw', function () {
    var targetId = $(this).data('target');
    var $input   = $('#' + targetId);
    var $icon    = $(this).find('i');

    if ($input.attr('type') === 'password') {
      $input.attr('type', 'text');
      $icon.removeClass('bi-eye').addClass('bi-eye-slash');
    } else {
      $input.attr('type', 'password');
      $icon.removeClass('bi-eye-slash').addClass('bi-eye');
    }
  });

  /* ── Register button click ──────────────────────────────── */
  $('#registerBtn').on('click', function () {
    // Clear previous errors
    clearErrors();

    var name            = $.trim($('#regName').val());
    var email           = $.trim($('#regEmail').val());
    var password        = $('#regPassword').val();
    var confirmPassword = $('#regConfirmPassword').val();

    // Client-side validation
    var isValid = true;

    if (!name) {
      showFieldError('regName', 'nameError', 'Full name is required.');
      isValid = false;
    }

    if (!email || !isValidEmail(email)) {
      showFieldError('regEmail', 'emailError', 'Please enter a valid email address.');
      isValid = false;
    }

    if (!password || password.length < 6) {
      showFieldError('regPassword', 'passwordError', 'Password must be at least 6 characters.');
      isValid = false;
    }

    if (password !== confirmPassword) {
      showFieldError('regConfirmPassword', 'confirmPasswordError', 'Passwords do not match.');
      isValid = false;
    }

    if (!isValid) return;

    // Show loading state
    setLoading(true);

    // AJAX POST to register.php
    $.ajax({
      url: 'php/register.php',
      type: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ name: name, email: email, password: password }),
      dataType: 'json',
      success: function (response) {
        setLoading(false);
        if (response.success) {
          showToast('Account created successfully! Redirecting to login…', 'success');
          setTimeout(function () {
            window.location.href = 'login.html';
          }, 1800);
        } else {
          showToast(response.message || 'Registration failed. Please try again.', 'error');
        }
      },
      error: function (xhr) {
        setLoading(false);
        var msg = 'Server error. Please try again.';
        try {
          var resp = JSON.parse(xhr.responseText);
          if (resp.message) msg = resp.message;
        } catch (e) {}
        showToast(msg, 'error');
      }
    });
  });

  /* ── Allow Enter key submission ─────────────────────────── */
  $('input').on('keypress', function (e) {
    if (e.which === 13) $('#registerBtn').trigger('click');
  });

  /* ── Helpers ─────────────────────────────────────────────── */

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function clearErrors() {
    $('.form-control').removeClass('is-invalid');
    $('.invalid-feedback').text('');
  }

  function showFieldError(inputId, errorId, message) {
    $('#' + inputId).addClass('is-invalid');
    $('#' + errorId).text(message);
  }

  function setLoading(loading) {
    if (loading) {
      $('#registerBtn').prop('disabled', true);
      $('#registerBtnText').text('Creating Account…');
      $('#registerSpinner').removeClass('d-none');
    } else {
      $('#registerBtn').prop('disabled', false);
      $('#registerBtnText').text('Create Account');
      $('#registerSpinner').addClass('d-none');
    }
  }

  function showToast(message, type) {
    var toastId = 'toast_' + Date.now();
    var cssClass = 'toast-success';
    var icon = 'bi-check-circle-fill';
    if (type === 'error') { cssClass = 'toast-error'; icon = 'bi-x-circle-fill'; }
    if (type === 'info')  { cssClass = 'toast-info';  icon = 'bi-info-circle-fill'; }

    var html =
      '<div id="' + toastId + '" class="toast toast-custom ' + cssClass + ' align-items-center border-0 mb-2" role="alert">' +
        '<div class="d-flex">' +
          '<div class="toast-body d-flex align-items-center gap-2">' +
            '<i class="bi ' + icon + '"></i>' + message +
          '</div>' +
          '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>' +
        '</div>' +
      '</div>';

    $('#toastContainer').append(html);
    var toastEl = document.getElementById(toastId);
    var toast   = new bootstrap.Toast(toastEl, { delay: 4000 });
    toast.show();
    $(toastEl).on('hidden.bs.toast', function () { $(this).remove(); });
  }

});
