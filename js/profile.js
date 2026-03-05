/**
 * profile.js
 * Loads and updates user profile via jQuery AJAX.
 * Sends Authorization: Bearer <token> header on every request.
 * GET  php/profile.php – fetch profile data
 * POST php/profile.php – update MongoDB profile fields
 */

$(document).ready(function () {

    /* ── Auth guard: redirect if no token ───────────────────── */
    var token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    /* ── Populate nav username immediately from localStorage ─── */
    var storedName = localStorage.getItem('userName') || 'User';
    $('#navName').text(storedName);

    /* ── Load profile on page load ──────────────────────────── */
    loadProfile();

    /* ── Edit button – switch to edit mode ──────────────────── */
    $('#editBtn').on('click', function () {
        enterEditMode();
    });

    /* ── Cancel button – back to view mode ──────────────────── */
    $('#cancelBtn').on('click', function () {
        loadProfile(); // reload fresh data and exit edit mode
    });

    /* ── Save button – POST updates ─────────────────────────── */
    $('#saveBtn').on('click', function () {
        var data = {
            age: $.trim($('#fieldAge').val()),
            dob: $('#fieldDob').val(),
            contact: $.trim($('#fieldContact').val()),
            address: $.trim($('#fieldAddress').val()),
            bio: $.trim($('#fieldBio').val())
        };

        setSaveLoading(true);

        $.ajax({
            url: 'php/profile.php',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify(data),
            dataType: 'json',
            headers: { 'Authorization': 'Bearer ' + token },
            success: function (response) {
                setSaveLoading(false);
                if (response.success) {
                    showToast('Profile updated successfully!', 'success');
                    renderProfile(response.profile);
                    exitEditMode();
                } else {
                    showToast(response.message || 'Update failed. Please try again.', 'error');
                }
            },
            error: function (xhr) {
                setSaveLoading(false);
                if (xhr.status === 401) {
                    showToast('Session expired. Please login again.', 'error');
                    setTimeout(doLogout, 2000);
                } else {
                    var msg = 'Server error. Please try again.';
                    try {
                        var resp = JSON.parse(xhr.responseText);
                        if (resp.message) msg = resp.message;
                    } catch (e) { }
                    showToast(msg, 'error');
                }
            }
        });
    });

    /* ── Logout button ───────────────────────────────────────── */
    $('#logoutBtn').on('click', function () {
        doLogout();
    });

    /* ── Functions ───────────────────────────────────────────── */

    function loadProfile() {
        $('#pageLoader').removeClass('d-none');
        $('#profileContent').addClass('d-none');
        exitEditMode();

        $.ajax({
            url: 'php/profile.php',
            type: 'GET',
            dataType: 'json',
            headers: { 'Authorization': 'Bearer ' + token },
            success: function (response) {
                $('#pageLoader').addClass('d-none');
                if (response.success) {
                    renderProfile(response.profile);
                    $('#profileContent').removeClass('d-none');
                } else {
                    showToast(response.message || 'Failed to load profile.', 'error');
                }
            },
            error: function (xhr) {
                $('#pageLoader').addClass('d-none');
                if (xhr.status === 401) {
                    showToast('Session expired. Redirecting to login…', 'error');
                    setTimeout(doLogout, 2000);
                } else {
                    showToast('Failed to load profile. Please refresh.', 'error');
                }
            }
        });
    }

    function renderProfile(profile) {
        // Account info (from MySQL via PHP)
        var name = profile.name || localStorage.getItem('userName') || '—';
        var email = profile.email || localStorage.getItem('userEmail') || '—';

        $('#profileDisplayName').text(name);
        $('#profileDisplayEmail').text(email);
        $('#navName').text(name);
        $('#fieldName').text(name);
        $('#fieldEmail').text(email);

        // MongoDB profile fields
        setFieldValue('viewAge', 'fieldAge', profile.age, '');
        setFieldValue('viewDob', 'fieldDob', profile.dob, '');
        setFieldValue('viewContact', 'fieldContact', profile.contact, '');
        setFieldValue('viewAddress', 'fieldAddress', profile.address, '');
        setFieldValue('viewBio', 'fieldBio', profile.bio, '');
    }

    function setFieldValue(viewId, inputId, value, defaultVal) {
        var display = value || defaultVal;
        var $view = $('#' + viewId);
        if (display) {
            $view.text(display).removeClass('empty-value');
        } else {
            $view.text('Not provided').addClass('empty-value');
        }
        $('#' + inputId).val(value || '');
    }

    function enterEditMode() {
        // Show inputs, hide view values
        $('.field-value[id^="view"]').addClass('d-none');
        $('.profile-input').removeClass('d-none');

        // Toggle buttons
        $('#editBtn').addClass('d-none');
        $('#saveBtn, #cancelBtn').removeClass('d-none');
    }

    function exitEditMode() {
        // Show view values, hide inputs
        $('.field-value[id^="view"]').removeClass('d-none');
        $('.profile-input').addClass('d-none');

        // Toggle buttons
        $('#editBtn').removeClass('d-none');
        $('#saveBtn, #cancelBtn').addClass('d-none');
        setSaveLoading(false);
    }

    function setSaveLoading(loading) {
        if (loading) {
            $('#saveBtn').prop('disabled', true);
            $('#saveBtnText').text('Saving…');
            $('#saveSpinner').removeClass('d-none');
        } else {
            $('#saveBtn').prop('disabled', false);
            $('#saveBtnText').text('Save Changes');
            $('#saveSpinner').addClass('d-none');
        }
    }

    function doLogout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        window.location.href = 'login.html';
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
