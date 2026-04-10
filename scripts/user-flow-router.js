(() => {
	// Get petID and username from localStorage
	let petID = localStorage.getItem('petID');
	let username = localStorage.getItem('username');
	
	// If username not found, try to get it from jurassicBark_user JSON
	if (!username) {
		const jurassicBarkUser = localStorage.getItem('jurassicBark_user');
		if (jurassicBarkUser) {
			try {
				const user = JSON.parse(jurassicBarkUser);
				username = user.username;
			} catch (e) {
				console.error('[user-stage-router] Failed to parse jurassicBark_user:', e);
			}
		}
	}

	// If either is missing, redirect to application page as default
	if (!petID || !username) {
		window.location.href = 'user-application-page.html';
		return;
	}

	// Get current page filename
	const currentPage = window.location.pathname.split('/').pop() || 'index.html';

	// Fetch the transaction data from the backend
	const findUserTransaction = async () => {
		try {
			// Call a PHP endpoint to find the transaction
			const response = await fetch('api/get-transaction-by-pet-user.php', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					petID: Number(petID),
					username: username
				})
			});

			const data = await response.json();

			// If no transaction found, go to application page
			if (!data || !data.transaction) {
				// Only redirect if not already on the target page
				if (currentPage !== 'user-application-page.html') {
					window.location.href = 'user-application-page.html';
				}
				return;
			}

			const transaction = data.transaction;
			const status = transaction.status?.trim();
			let targetPage = 'user-application-page.html';

			// Determine target page based on status
			if (status === "Application Placed" || status === 'Application Approved' || status === 'Meet and Greet Scheduled') {
				targetPage = 'meet-greet-page.html';
			} else if (status === 'Ready for Adoption') {
				targetPage = 'payment-page.html';
			} else if (status === 'Adopted-Final' || status === "Paid" || status === "Paid - Approved") {
				targetPage = 'user-adopted.html';
			}

			// Only redirect if not already on the target page
			if (currentPage !== targetPage) {
				window.location.href = targetPage;
			}
		} catch (err) {
			console.error('Error finding transaction:', err);
			// On error, go to application page as default (if not already there)
			if (currentPage !== 'user-application-page.html') {
				window.location.href = 'user-application-page.html';
			}
		}
	};

	// Execute the routing logic
	findUserTransaction();
})();
