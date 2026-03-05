/**
 * login.js
 * Handles login form via jQuery AJAX only (no form submission).
 * On success: saves authToken + user info to localStorage, redirects to profile.
 */

$(document).ready(function () {

    /* ── Redirect if already logged in ─────────────────────── */
    if (localStorage.getItem('authToken')) {
        window.location.href = 'profile.html';
        return;
    }

    /* ── Password visibility toggle ─────────────────────────── */
    $(document).on('click', '.toggle-pw', function () {
        var targetId = $(this).data('target');
        var $input = $('#' + targetId);
        var $icon = $(this).find('i');

        if ($input.attr('type') === 'password') {
            $input.attr('type', 'text');
            $icon.removeClass('bi-eye').addClass('bi-eye-slash');
        } else {
            $input.attr('type', 'password');
            $icon.removeClass('bi-eye-slash').addClass('bi-eye');
        }
    });

    /* ── Login button click ─────────────────────────────────── */
    $('#loginBtn').on('click', function () {
        clearErrors();

        var email = $.trim($('#loginEmail').val());
        var password = $('#loginPassword').val();

        // Client-side validation
        var isValid = true;

        if (!email || !isValidEmail(email)) {
            showFieldError('loginEmail', 'loginEmailError', 'Please enter a valid email address.');
            isValid = false;
        }

        if (!password) {
            showFieldError('loginPassword', 'loginPasswordError', 'Password is required.');
            isValid = false;
        }

        if (!isValid) return;

        setLoading(true);

        // AJAX POST to login.php
        $.ajax({
            url: 'php/login.php',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ email: email, password: password }),
            dataType: 'json',
            success: function (response) {
                setLoading(false);
                if (response.success) {
                    // Store session data in localStorage
                    localStorage.setItem('authToken', response.token);
                    localStorage.setItem('userEmail', response.email);
                    localStorage.setItem('userName', response.name);

                    showToast('Login successful! Redirecting…', 'success');
                    setTimeout(function () {
                        window.location.href = 'profile.html';
                    }, 1000);
                } else {
                    showToast(response.message || 'Invalid credentials. Please try again.', 'error');
                }
            },
            error: function (xhr) {
                setLoading(false);
                var msg = 'Server error. Please try again.';
                try {
                    var resp = JSON.parse(xhr.responseText);
                    if (resp.message) msg = resp.message;
                } catch (e) { }
                showToast(msg, 'error');
            }
        });
    });

    /* ── Allow Enter key submission ─────────────────────────── */
    $('input').on('keypress', function (e) {
        if (e.which === 13) $('#loginBtn').trigger('click');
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
            $('#loginBtn').prop('disabled', true);
            $('#loginBtnText').text('Signing In…');
            $('#loginSpinner').removeClass('d-none');
        } else {
            $('#loginBtn').prop('disabled', false);
            $('#loginBtnText').text('Sign In');
            $('#loginSpinner').addClass('d-none');
        }
    }

    function showToast(message, type) {
        var toastId = 'toast_' + Date.now();
        var cssClass = 'toast-success';
        var icon = 'bi-check-circle-fill';
        if (type === 'error') { cssClass = 'toast-error'; icon = 'bi-x-circle-fill'; }
        if (type === 'info') { cssClass = 'toast-info'; icon = 'bi-info-circle-fill'; }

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
        var toast = new bootstrap.Toast(toastEl, { delay: 4000 });
        toast.show();
        $(toastEl).on('hidden.bs.toast', function () { $(this).remove(); });
    }

});
